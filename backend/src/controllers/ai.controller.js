import Devotee from '../models/Devotee.js';
import { queryGemini, validatePipeline, generateSummary } from '../services/gemini.service.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export const aiQuery = async (req, res, next) => {
  try {
    const { message, conversationHistory = [] } = req.body;

    if (!message || typeof message !== 'string') {
      return errorResponse(res, 'Message is required', 400);
    }

    const aiResponse = await queryGemini(message, conversationHistory);

    if (aiResponse.type === 'chat') {
      return successResponse(res, {
        type: 'chat',
        message: aiResponse.message,
        query: null,
        results: null,
      });
    }

    if (aiResponse.type === 'query' && aiResponse.pipeline) {
      try {
        validatePipeline(aiResponse.pipeline);
      } catch (validationError) {
        return errorResponse(res, `Invalid query generated: ${validationError.message}`, 400);
      }

      const results = await Devotee.aggregate(aiResponse.pipeline);

      const summary = await generateSummary(message, results);

      return successResponse(res, {
        type: 'query',
        message: summary,
        explanation: aiResponse.explanation || '',
        query: aiResponse.pipeline,
        results,
        resultCount: results.length,
      });
    }

    return successResponse(res, {
      type: 'chat',
      message: aiResponse.message || 'I could not process that request. Please try rephrasing.',
      query: null,
      results: null,
    });
  } catch (error) {
    if (error.message?.includes('GEMINI_API_KEY')) {
      return errorResponse(res, error.message, 503);
    }
    next(error);
  }
};
