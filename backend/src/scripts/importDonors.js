/**
 * Import Janmashtami'26 Donors Database CSV into the Devotee collection.
 *
 * CSV layout (side-by-side):
 *   Left cols 0-11:  Inspired By | Donar Name | Amount | Donar Number | Email | Media | Relation | Address | Gift Status | Remark | Year 2025 | Year 2026
 *   Right cols 14-18: Donar Name | Donar Number | email | Amount | Address   (unidentified donors — connectedDevotee left blank)
 *
 * Usage:
 *   node src/scripts/importDonors.js <MONGODB_URI> [CSV_PATH] [--dry-run]
 */

import fs from 'fs';
import mongoose from 'mongoose';
import Devotee from '../models/Devotee.js';

const DRY_RUN = process.argv.includes('--dry-run');
const positionalArgs = process.argv.slice(2).filter(a => !a.startsWith('--'));
const MONGODB_URI = positionalArgs[0] || process.env.MONGODB_URI;
const CSV_PATH = positionalArgs[1] || "/Users/sshivam/Downloads/Janmashtami'26 Account and Fundrasing Sheets - Donars Database.csv";

if (!MONGODB_URI) {
  console.error('Usage: node src/scripts/importDonors.js <MONGODB_URI> [CSV_PATH] [--dry-run]');
  process.exit(1);
}

// ── helpers ──────────────────────────────────────────────────────────────────

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') { inQuotes = !inQuotes; }
    else if (ch === ',' && !inQuotes) { result.push(current.trim()); current = ''; }
    else { current += ch; }
  }
  result.push(current.trim());
  return result;
}

function cleanPhone(phone) {
  if (!phone) return '';
  let p = phone.trim().replace(/[\s\-()]/g, '');
  if (p.startsWith('+91')) p = p.slice(3);
  if (p.startsWith('91') && p.length === 12) p = p.slice(2);
  // Remove any remaining non-digit chars
  p = p.replace(/\D/g, '');
  return p;
}

function cleanAmount(raw) {
  if (!raw) return 0;
  // Remove ₹, commas, spaces
  const cleaned = raw.replace(/[₹,\s]/g, '');
  const n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
}

function splitName(fullName) {
  // Remove common suffixes/prefixes in brackets
  let name = fullName.replace(/\[.*?\]/g, '').trim();
  // Remove titles like "Mr", "Mrs"
  name = name.replace(/^(Mr\.?|Mrs\.?|Ms\.?|Dr\.?)\s+/i, '').trim();
  const parts = name.split(/\s+/);
  if (parts.length === 0) return { firstName: '', lastName: '' };
  if (parts.length === 1) return { firstName: parts[0], lastName: '' };
  return { firstName: parts[0], lastName: parts.slice(1).join(' ') };
}

/** Extract the POC name from "Inspired By" column.  Only values like "Name Pr [₹amount]" are real. */
function extractConnectedDevotee(raw) {
  if (!raw) return '';
  const match = raw.match(/^(.+?)\s*\[₹/);
  if (match) return match[1].trim();
  // Not a real inspired-by name (address spillover, location, etc.)
  return '';
}

function parsePincode(address) {
  if (!address) return '';
  // Look for 6-digit Indian pincode
  const match = address.match(/\b(\d{6})\b/);
  return match ? match[1] : '';
}

// ── main ─────────────────────────────────────────────────────────────────────

async function importDonors() {
  if (DRY_RUN) console.log('=== DRY RUN MODE — no DB writes ===\n');

  if (!DRY_RUN) {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB:', mongoose.connection.name);
  }

  const raw = fs.readFileSync(CSV_PATH, 'utf-8');
  const lines = raw.split('\n');
  console.log(`Read ${lines.length} lines from CSV\n`);

  // Parse all rows
  let currentInspiredBy = '';
  const donors = []; // { source: 'left'|'right', ...fields }

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCSVLine(lines[i]);

    // ── Left side (cols 0–9) ──
    if (cols[0]) currentInspiredBy = cols[0];

    const lName = (cols[1] || '').trim();
    const lAmount = cols[2] || '';
    const lPhone = (cols[3] || '').trim();
    const lEmail = (cols[4] || '').trim();
    const lAddress = (cols[7] || '').trim();
    const lRemark = (cols[9] || '').trim();

    // Skip summary rows
    if (lName && lName !== 'Grand Total') {
      const connectedDevotee = extractConnectedDevotee(currentInspiredBy);
      donors.push({
        source: 'left',
        rawName: lName,
        phone: cleanPhone(lPhone),
        email: lEmail.toLowerCase(),
        amount: cleanAmount(lAmount),
        address: lAddress,
        remark: lRemark,
        connectedDevotee,
        line: i + 1,
      });
    }

    // ── Right side (cols 14–18) — unidentified donors ──
    const rName = (cols[14] || '').trim();
    const rPhone = (cols[15] || '').trim();
    const rEmail = (cols[16] || '').trim();
    const rAmount = (cols[17] || '').trim();
    const rAddress = (cols[18] || '').trim();

    // Skip the header row echoed on the right side
    if (rName === 'Donar Name') continue;

    if (rName || rPhone) {
      donors.push({
        source: 'right',
        rawName: rName,
        phone: cleanPhone(rPhone),
        email: rEmail.toLowerCase(),
        amount: cleanAmount(rAmount),
        address: rAddress,
        remark: '',
        connectedDevotee: '', // unidentified — keep blank per instructions
        line: i + 1,
      });
    }
  }

  console.log(`Parsed ${donors.length} donor entries (left + right)\n`);

  // ── Filter: must have phone (required field) ──
  const withPhone = donors.filter(d => d.phone && d.phone.length >= 10);
  const noPhone = donors.filter(d => !d.phone || d.phone.length < 10);
  console.log(`With valid phone: ${withPhone.length}`);
  console.log(`Without phone (will skip): ${noPhone.length}`);
  if (noPhone.length > 0) {
    console.log('  Skipped entries without phone:');
    noPhone.forEach(d => console.log(`    Line ${d.line}: ${d.rawName || '(no name)'} | email: ${d.email || 'none'} | amt: ${d.amount}`));
  }
  console.log('');

  // ── Dedup within CSV by phone ──
  const seen = new Map();
  const deduped = [];
  for (const d of withPhone) {
    if (seen.has(d.phone)) {
      const prev = seen.get(d.phone);
      console.log(`  Dedup: "${d.rawName}" (line ${d.line}) — same phone as "${prev.rawName}" (line ${prev.line}). Keeping first.`);
      continue;
    }
    seen.set(d.phone, d);
    deduped.push(d);
  }
  console.log(`\nAfter dedup: ${deduped.length} unique donors\n`);

  // ── Import ──
  let imported = 0, skipped = 0, updated = 0, errors = 0;

  for (const d of deduped) {
    try {
      const { firstName, lastName } = splitName(d.rawName || '');

      if (!firstName) {
        console.log(`  SKIP line ${d.line}: no parseable name from "${d.rawName}"`);
        skipped++;
        continue;
      }

      // Build address
      const pincode = parsePincode(d.address);
      const addressObj = {
        street: d.address,
        city: '',
        state: '',
        pincode,
        country: 'India',
      };

      // Donation fields
      const isECSDonor = d.amount > 0;
      const donationFrequency = 'One-time';

      // Build the devotee doc
      const doc = {
        firstName,
        lastName,
        phone: d.phone,
        email: d.email || undefined,
        currentAddress: addressObj,
        isECSDonor,
        ecsAmount: d.amount,
        donationFrequency: isECSDonor ? donationFrequency : '',
        connectedDevotee: d.connectedDevotee,
        remark: d.remark || '',
        tags: ['Janmashtami26-Donor'],
        isActive: true,
      };

      if (DRY_RUN) {
        console.log(`  [DRY] Would import: ${firstName} ${lastName} | phone: ${d.phone} | ₹${d.amount} | connected: ${d.connectedDevotee || '(none)'} | ${d.source}`);
        imported++;
        continue;
      }

      // Check if already exists by phone
      const existing = await Devotee.findOne({ phone: d.phone });

      if (existing) {
        // Update donation info and tag if the existing record doesn't have it
        const updates = {};
        if (d.amount > 0 && !existing.isECSDonor) {
          updates.isECSDonor = true;
          updates.ecsAmount = d.amount;
          updates.donationFrequency = 'One-time';
        }
        if (d.connectedDevotee && !existing.connectedDevotee) {
          updates.connectedDevotee = d.connectedDevotee;
        }
        if (!existing.tags.includes('Janmashtami26-Donor')) {
          updates.tags = [...existing.tags, 'Janmashtami26-Donor'];
        }
        // Fill in email if missing
        if (d.email && !existing.email) {
          updates.email = d.email;
        }
        // Fill in address if missing
        if (d.address && (!existing.currentAddress?.street || existing.currentAddress.street === '')) {
          updates.currentAddress = addressObj;
        }

        if (Object.keys(updates).length > 0) {
          await Devotee.findByIdAndUpdate(existing._id, updates);
          console.log(`  UPDATED: ${existing.firstName} ${existing.lastName} (${d.phone}) — added: ${Object.keys(updates).join(', ')}`);
          updated++;
        } else {
          console.log(`  SKIP (exists): ${existing.firstName} ${existing.lastName} (${d.phone})`);
          skipped++;
        }
        continue;
      }

      await Devotee.create(doc);
      console.log(`  IMPORTED: ${firstName} ${lastName} (${d.phone}) | ₹${d.amount} | connected: ${d.connectedDevotee || '(none)'}`);
      imported++;
    } catch (err) {
      console.error(`  ERROR line ${d.line} "${d.rawName}": ${err.message}`);
      errors++;
    }
  }

  console.log('\n════════════════════════════════════════');
  console.log(`  Imported: ${imported}`);
  console.log(`  Updated:  ${updated}`);
  console.log(`  Skipped:  ${skipped}`);
  console.log(`  Errors:   ${errors}`);
  console.log('════════════════════════════════════════');

  // Suggested new fields found in CSV but not stored:
  console.log('\n📋 Additional fields in CSV not stored in DB (FYI):');
  console.log('  - Media (Razorpay/UPI) — payment method');
  console.log('  - Relation with POC');
  console.log('  - Gift Status');
  console.log('  - Year 2025 / Year 2026 (yearly donation tracking)');

  if (!DRY_RUN) await mongoose.disconnect();
  process.exit(0);
}

importDonors().catch(err => {
  console.error('Import failed:', err.message);
  process.exit(1);
});
