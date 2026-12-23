import fs from 'fs';
import mongoose from 'mongoose';
import csvParser from 'csv-parser';

// Direct connection - bypass dotenv to avoid local .env override
const MONGODB_URI = process.argv[2] || process.env.MONGODB_URI;
const CSV_PATH = process.argv[3] || '/Users/sshivam/Downloads/ISKCON Jia Sarai Database (Responses) - All Database.csv';

if (!MONGODB_URI) {
  console.error('Usage: node src/scripts/importCSV.js <MONGODB_URI> [CSV_PATH]');
  process.exit(1);
}

// Import schema after connection
import Devotee from '../models/Devotee.js';

function parseDate(dateStr) {
  if (!dateStr || dateStr.trim() === '') return null;
  const str = dateStr.trim();

  // Try "22-Mar-1989" format
  const monthNames = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
  const match1 = str.match(/^(\d{1,2})-([A-Za-z]{3})-(\d{4})$/);
  if (match1) {
    const month = monthNames[match1[2]];
    if (month !== undefined) return new Date(parseInt(match1[3]), month, parseInt(match1[1]));
  }

  // Try "M/D/YYYY" or "MM/DD/YYYY" format
  const match2 = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (match2) {
    return new Date(parseInt(match2[3]), parseInt(match2[1]) - 1, parseInt(match2[2]));
  }

  // Try native Date parse
  const d = new Date(str);
  if (!isNaN(d.getTime())) return d;

  return null;
}

function parseChantingRounds(str) {
  if (!str) return 0;
  const s = str.trim().toLowerCase();
  if (s.includes('16') || s.includes('above')) return 16;
  if (s.includes('8-15') || s.includes('9-16')) return 12;
  if (s.includes('5-8')) return 6;
  if (s.includes('0-4')) return 2;
  return 0;
}

function parseOccupationType(str) {
  if (!str) return '';
  const s = str.trim().toLowerCase();
  if (s.includes('student') || s.includes('pursuing') || s.includes('research scholar')) return 'Student';
  if (s.includes('working') || s.includes('engineer') || s.includes('developer') || s.includes('analyst') ||
      s.includes('faculty') || s.includes('editor') || s.includes('manager') || s.includes('private job') ||
      s.includes('postdoc') || s.includes('scientist') || s.includes('consultant')) return 'Working Professional';
  if (s.includes('homemaker')) return 'Homemaker';
  if (s.includes('retired')) return 'Retired';
  if (s.includes('self') || s.includes('business') || s.includes('freelan')) return 'Self-Employed';
  if (s.includes('preparing') || s.includes('goshala') || s.includes('teaching')) return 'Other';
  return 'Other';
}

function parseConnectionSource(str) {
  if (!str) return '';
  const s = str.trim();
  if (s === 'IIT Alumni' || s === 'IIT Jia Sarai BACE') return 'IITD';
  if (s === 'Gita Essence') return 'Other College';
  if (s === 'Congregation') return 'Area Devotee';
  return 'Other';
}

function parseInitiationStatus(spiritualName) {
  if (!spiritualName || spiritualName.trim() === '' || spiritualName.trim().toLowerCase() === 'na' ||
      spiritualName.trim() === '-' || spiritualName.trim().toLowerCase() === 'n/a') {
    return 'Not Initiated';
  }
  const s = spiritualName.trim().toLowerCase();
  if (s.includes('das') || s.includes('devi') || s.includes('dasi')) return 'First Initiation';
  return 'Aspiring';
}

function splitName(fullName) {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return { firstName: parts[0], lastName: '' };
  const firstName = parts[0];
  const lastName = parts.slice(1).join(' ');
  return { firstName, lastName };
}

function cleanPhone(phone) {
  if (!phone) return '';
  // Remove spaces, dashes, country code
  let p = phone.trim().replace(/[\s\-()]/g, '');
  if (p.startsWith('+91')) p = p.slice(3);
  if (p.startsWith('91') && p.length === 12) p = p.slice(2);
  return p;
}

function getVal(row, partialKey) {
  const key = Object.keys(row).find(k => k.includes(partialKey));
  return key ? (row[key] || '').trim() : '';
}

async function importData() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB:', mongoose.connection.name);

    const rows = await new Promise((resolve, reject) => {
      const data = [];
      fs.createReadStream(CSV_PATH)
        .pipe(csvParser())
        .on('data', (row) => data.push(row))
        .on('end', () => resolve(data))
        .on('error', reject);
    });

    console.log(`Parsed ${rows.length} rows from CSV`);

    let imported = 0;
    let skipped = 0;
    let errors = 0;

    for (const row of rows) {
      try {
        const fullName = getVal(row, 'Full Name');
        const phone = cleanPhone(getVal(row, 'Phone No'));
        const email = getVal(row, 'Email Address').toLowerCase();

        if (!fullName || !phone) {
          console.log(`  Skipping row ${getVal(row, 'SN')}: missing name or phone`);
          skipped++;
          continue;
        }

        // Check if already exists
        const existing = await Devotee.findOne({
          $or: [
            { phone },
            ...(email ? [{ email }] : []),
          ],
        });

        if (existing) {
          console.log(`  Skipping "${fullName}" (phone: ${phone}): already exists`);
          skipped++;
          continue;
        }

        const { firstName, lastName } = splitName(fullName);
        const spiritualName = getVal(row, 'Initiated Name');
        const dob = parseDate(getVal(row, 'Date of Birth'));
        const address = getVal(row, 'Current Address');
        const maritalStatus = getVal(row, 'Marital status');
        const marriageDate = parseDate(getVal(row, 'marriage date'));
        const chanting = parseChantingRounds(getVal(row, 'rounds do you Chant'));
        const occupation = getVal(row, 'Current Occupation');
        const education = getVal(row, 'Educational Qualification');
        const yearJoining = getVal(row, 'Year of Joining');
        const group = getVal(row, 'BACE/Preaching Group');
        const counselor = getVal(row, 'Devotee Name you are connected');
        const volunteer = getVal(row, 'Willing to Volunteer');
        const support = getVal(row, 'Type of Support');
        const feedback = getVal(row, 'Suggestions or Feedback');

        const devotee = {
          firstName,
          lastName: lastName || '',
          spiritualName: (spiritualName && spiritualName.toLowerCase() !== 'na' && spiritualName !== '-' && spiritualName.toLowerCase() !== 'n/a') ? spiritualName : '',
          phone,
          email: email || undefined,
          dateOfBirth: dob || undefined,
          currentAddress: {
            street: address,
            city: '',
            state: '',
            pincode: '',
            country: 'India',
          },
          isMarried: maritalStatus.toLowerCase() === 'married',
          anniversary: marriageDate || undefined,
          chantingRounds: chanting,
          initiationStatus: parseInitiationStatus(spiritualName),
          occupation,
          occupationType: parseOccupationType(occupation),
          connectionSource: parseConnectionSource(group),
          connectedSince: yearJoining ? new Date(parseInt(yearJoining), 0, 1) : undefined,
          counselor,
          education,
          willingToVolunteer: ['Yes', 'No', 'Maybe'].includes(volunteer) ? volunteer : '',
          supportExpected: support,
          remark: feedback && feedback.toLowerCase() !== 'nothing' && feedback !== '-' ? feedback : '',
          tags: group ? [group] : [],
          isActive: true,
        };

        await Devotee.create(devotee);
        imported++;
        console.log(`  Imported: ${firstName} ${lastName} (${phone})`);
      } catch (err) {
        console.error(`  Error importing row ${getVal(row, 'SN')}: ${err.message}`);
        errors++;
      }
    }

    console.log(`\nDone! Imported: ${imported}, Skipped: ${skipped}, Errors: ${errors}`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Import failed:', error.message);
    process.exit(1);
  }
}

importData();
