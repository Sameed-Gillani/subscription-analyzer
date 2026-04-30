const express = require('express');
const router = express.Router();
const Subscription = require('../models/Subscription');
const { protect } = require('../middleware/authMiddleware');
const { validateSubscription, handleValidationErrors } = require('../middleware/validationMiddleware');

// ─────────────────────────────────────────────
// ROUTE 1: GET /api/subscriptions
// Get all subscriptions for the logged-in user
// ─────────────────────────────────────────────
router.get('/', protect, async (req, res) => {
  try {
    const subscriptions = await Subscription.find({ user: req.user._id })
      .sort({ createdAt: -1 });
    res.json(subscriptions);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching subscriptions' });
  }
});

// ─────────────────────────────────────────────
// ROUTE 2: POST /api/subscriptions
// Add a new subscription
// ─────────────────────────────────────────────
router.post('/', protect, validateSubscription, handleValidationErrors, async (req, res) => {
  const { name, cost, billingCycle, startDate, category, notes } = req.body;
  try {
    const subscription = await Subscription.create({
      user: req.user._id,
      name,
      cost,
      billingCycle,
      startDate,
      category,
      notes,
    });
    res.status(201).json(subscription);
  } catch (error) {
    res.status(500).json({ message: 'Error creating subscription' });
  }
});

// ─────────────────────────────────────────────
// ROUTE 3: PUT /api/subscriptions/:id
// Update a subscription
// ─────────────────────────────────────────────
router.put('/:id', protect, validateSubscription, handleValidationErrors, async (req, res) => {
  try {
    const subscription = await Subscription.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      {
        name: req.body.name,
        cost: req.body.cost,
        billingCycle: req.body.billingCycle,
        startDate: req.body.startDate,
        category: req.body.category,
        notes: req.body.notes,
        isActive: req.body.isActive !== undefined ? req.body.isActive : true,
      },
      { new: true }
    );
    if (!subscription) {
      return res.status(404).json({ message: 'Subscription not found' });
    }
    res.json(subscription);
  } catch (error) {
    res.status(500).json({ message: 'Error updating subscription' });
  }
});

// ─────────────────────────────────────────────
// ROUTE 4: DELETE /api/subscriptions/:id
// Delete a subscription
// ─────────────────────────────────────────────
router.delete('/:id', protect, async (req, res) => {
  try {
    const subscription = await Subscription.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!subscription) {
      return res.status(404).json({ message: 'Subscription not found' });
    }
    res.json({ message: 'Subscription deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting subscription' });
  }
});

// ─────────────────────────────────────────────
// ROUTE 5: GET /api/subscriptions/alerts
// CORE FINTECH LOGIC — Alert System
//
// Query 1 (Aggregation): Group subscriptions by category, sum monthly cost per group
// Query 2 (Filtering):   Filter subscriptions that breach defined alert thresholds
//
// Alert Rules:
//   R1 — Any single subscription costs more than PKR 3,000/month  → HIGH COST alert
//   R2 — Total monthly spend exceeds PKR 8,000                    → OVERSPEND alert
//   R3 — Yearly billing subscription costs more than PKR 15,000   → LARGE YEARLY alert
//   R4 — Any category alone accounts for >50% of total spend      → CATEGORY DOMINANCE alert
//   R5 — User has more than 5 active subscriptions                → SUBSCRIPTION COUNT alert
// ─────────────────────────────────────────────
router.get('/alerts', protect, async (req, res) => {
  try {
    // Query 1: Fetch all active subscriptions (filtering query)
    const subscriptions = await Subscription.find({ user: req.user._id, isActive: true });

    if (subscriptions.length === 0) {
      return res.json({ summary: {}, categoryBreakdown: [], alerts: [] });
    }

    // Helper: normalize any billing cycle to monthly equivalent cost
    const toMonthlyCost = (cost, cycle) => {
      if (cycle === 'yearly') return cost / 12;
      if (cycle === 'weekly') return cost * 4.33;
      return cost;
    };

    // ── Summary Stats ──
    let totalMonthly = 0;
    subscriptions.forEach((sub) => {
      totalMonthly += toMonthlyCost(sub.cost, sub.billingCycle);
    });
    const totalYearly = totalMonthly * 12;

    // ── Query 2 (Aggregation): Group by category, sum monthly cost ──
    const categoryMap = {};
    subscriptions.forEach((sub) => {
      const cat = sub.category;
      const monthly = toMonthlyCost(sub.cost, sub.billingCycle);
      if (!categoryMap[cat]) {
        categoryMap[cat] = { categoryName: cat, totalMonthly: 0, count: 0, subscriptions: [] };
      }
      categoryMap[cat].totalMonthly += monthly;
      categoryMap[cat].count += 1;
      categoryMap[cat].subscriptions.push(sub.name);
    });

    const categoryBreakdown = Object.values(categoryMap)
      .map((cat) => ({
        ...cat,
        totalMonthly: parseFloat(cat.totalMonthly.toFixed(2)),
        percentage: parseFloat(((cat.totalMonthly / totalMonthly) * 100).toFixed(1)),
      }))
      .sort((a, b) => b.totalMonthly - a.totalMonthly);

    // ── CORE ALERT SYSTEM LOGIC ──
    // Each rule evaluates a condition and fires a typed alert if triggered

    const alerts = [];

    // R1 — High-cost individual subscription (> PKR 3,000/month equivalent)
    subscriptions.forEach((sub) => {
      const monthly = toMonthlyCost(sub.cost, sub.billingCycle);
      if (monthly > 3000) {
        alerts.push({
          type: 'danger',
          rule: 'R1_HIGH_COST',
          message: `"${sub.name}" costs PKR ${monthly.toFixed(0)}/month — exceeds the PKR 3,000 single-subscription limit.`,
        });
      }
    });

    // R2 — Total monthly overspend (> PKR 8,000)
    if (totalMonthly > 8000) {
      alerts.push({
        type: 'danger',
        rule: 'R2_OVERSPEND',
        message: `Total monthly spend is PKR ${totalMonthly.toFixed(0)}, exceeding the PKR 8,000 budget threshold.`,
      });
    }

    // R3 — Large yearly billing (individual subscription billed yearly > PKR 15,000)
    subscriptions
      .filter((sub) => sub.billingCycle === 'yearly' && sub.cost > 15000)
      .forEach((sub) => {
        alerts.push({
          type: 'warning',
          rule: 'R3_LARGE_YEARLY',
          message: `"${sub.name}" has a yearly charge of PKR ${sub.cost.toLocaleString()} — plan your budget accordingly.`,
        });
      });

    // R4 — Category dominance: one category > 50% of total spend
    categoryBreakdown.forEach((cat) => {
      if (cat.percentage > 50) {
        alerts.push({
          type: 'warning',
          rule: 'R4_CATEGORY_DOMINANCE',
          message: `"${cat.categoryName}" makes up ${cat.percentage}% of your total spend — consider diversifying or cutting back.`,
        });
      }
    });

    // R5 — Too many subscriptions (> 5 active)
    if (subscriptions.length > 5) {
      alerts.push({
        type: 'info',
        rule: 'R5_COUNT',
        message: `You have ${subscriptions.length} active subscriptions. Review if all are still needed.`,
      });
    }

    // All-clear message when no alerts fire
    if (alerts.length === 0) {
      alerts.push({
        type: 'success',
        rule: 'ALL_CLEAR',
        message: 'All subscriptions are within healthy spending limits. No alerts triggered.',
      });
    }

    res.json({
      summary: {
        totalMonthly: parseFloat(totalMonthly.toFixed(2)),
        totalYearly: parseFloat(totalYearly.toFixed(2)),
        activeCount: subscriptions.length,
        alertCount: alerts.filter((a) => a.type !== 'success').length,
      },
      categoryBreakdown,
      alerts,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error computing alerts' });
  }
});

module.exports = router;
