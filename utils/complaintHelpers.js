const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');

const PRIORITY_WEIGHT = {
  Urgent: 4,
  High: 3,
  Medium: 2,
  Low: 1
};

const VALID_STATUSES = ['Pending', 'In Progress', 'Resolved'];
const VALID_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

const STOPWORDS = new Set([
  'the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'or', 'of', 'to', 'in',
  'for', 'with', 'this', 'that', 'from', 'are', 'was', 'were', 'has', 'have',
  'had', 'not', 'our', 'my', 'your', 'near', 'village', 'please', 'problem',
  'issue', 'complaint', 'there', 'here', 'very', 'since', 'days', 'many'
]);

const URGENT_KEYWORDS = [
  'urgent', 'emergency', 'accident', 'fire', 'flood', 'collapse', 'collapsed',
  'live wire', 'electric shock', 'sparking', 'short circuit', 'contaminated',
  'sewage overflow', 'broken pole', 'danger', 'dangerous', 'injured', 'burst pipe',
  'అత్యవసర', 'ప్రమాదం', 'కరెంట్', 'తీగ', 'నీరు కలుషితం', 'వరద'
];

function normalizeStatus(status) {
  if (status === 'Completed') return 'Resolved';
  if (VALID_STATUSES.includes(status)) return status;
  return 'Pending';
}

function normalizePriority(priority) {
  if (VALID_PRIORITIES.includes(priority)) return priority;
  return 'Medium';
}

function evaluatePriority(requestedPriority, description = '') {
  const chosen = normalizePriority(requestedPriority);
  const lower = String(description || '').toLowerCase();
  const hasUrgentKeyword = URGENT_KEYWORDS.some((kw) => lower.includes(kw));

  if (hasUrgentKeyword && (chosen === 'Low' || chosen === 'Medium')) {
    return { priority: 'High', autoEscalated: true };
  }
  return { priority: chosen, autoEscalated: false };
}

function tokenizeText(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((token) => token.length >= 3 && !STOPWORDS.has(token));
}

function computeTokenSimilarity(tokensA, tokensB) {
  if (!tokensA.length || !tokensB.length) return 0;
  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  let intersection = 0;
  for (const t of setA) {
    if (setB.has(t)) intersection++;
  }
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : intersection / union;
}

async function findPotentialDuplicates({ village, category, description = '', excludeId = null }) {
  if (!village || !category) return [];

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const query = {
    village: { $regex: `^${String(village).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
    category: { $regex: `^${String(category).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
    $or: [
      { status: { $in: ['Pending', 'In Progress'] } },
      { createdAt: { $gte: thirtyDaysAgo } }
    ]
  };

  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  const candidates = await Complaint.find(query)
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  const inputClean = String(description || '').trim().toLowerCase();
  const inputTokens = tokenizeText(inputClean);

  const matches = [];
  for (const candidate of candidates) {
    const candDesc = String(candidate.description || '').trim().toLowerCase();
    const candTokens = tokenizeText(candDesc);

    let score = 0;
    let reason = '';

    if (inputClean && candDesc) {
      if (inputClean === candDesc || (inputClean.length >= 12 && (candDesc.includes(inputClean) || inputClean.includes(candDesc)))) {
        score = 0.95;
        reason = 'Matching complaint description in the same village & category';
      } else {
        const jaccard = computeTokenSimilarity(inputTokens, candTokens);
        if (jaccard >= 0.35) {
          score = jaccard;
          reason = 'Similar issue keywords reported in the same village & category';
        }
      }
    } else if (normalizeStatus(candidate.status) !== 'Resolved') {
      // Voice-only or minimal text: match active complaint in same village + category
      score = 0.5;
      reason = 'Active complaint already exists for this category in your village';
    }

    if (score > 0) {
      matches.push({
        _id: candidate._id,
        complaintId: candidate.complaintId,
        category: candidate.category,
        village: candidate.village,
        description: candidate.description,
        status: normalizeStatus(candidate.status),
        priority: normalizePriority(candidate.priority),
        hasAudio: Boolean(candidate.audio),
        createdAt: candidate.createdAt,
        duplicateGroupId: candidate.duplicateGroupId || candidate.complaintId,
        score: Number(score.toFixed(2)),
        reason
      });
    }
  }

  matches.sort((a, b) => b.score - a.score || new Date(b.createdAt) - new Date(a.createdAt));
  return matches.slice(0, 5);
}

async function createNotification(payload) {
  try {
    return await Notification.create(payload);
  } catch (err) {
    console.error('Notification creation error:', err.message);
    return null;
  }
}

module.exports = {
  PRIORITY_WEIGHT,
  VALID_STATUSES,
  VALID_PRIORITIES,
  normalizeStatus,
  normalizePriority,
  evaluatePriority,
  findPotentialDuplicates,
  createNotification
};
