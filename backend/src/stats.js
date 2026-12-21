const { STATUSES } = require('./validate');

// Story 7: totals and rates for the stats page
function computeStats(applications) {
  const total = applications.length;

  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  applications.forEach((app) => {
    if (byStatus[app.status] !== undefined) byStatus[app.status] += 1;
  });

  // A "response" is anything that moved past Applied (interview, offer or rejection)
  const responses = total - byStatus.Applied;
  const rate = (count) => (total === 0 ? 0 : Math.round((count / total) * 100));

  return {
    total,
    byStatus,
    responseRate: rate(responses),
    interviewRate: rate(byStatus.Interview + byStatus.Offer),
    offers: byStatus.Offer,
    followUpsSet: applications.filter((app) => app.followUpDate).length,
  };
}

module.exports = { computeStats };
