const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

const isBlank = (value) => typeof value !== 'string' || value.trim() === '';

// Checks the body of a create or update request.
// Returns { errors: [...], value: {...cleaned data} }
function validateApplication(body = {}) {
  const errors = [];

  if (isBlank(body.company)) errors.push('Company is required');
  if (isBlank(body.title)) errors.push('Job title is required');

  if (isBlank(body.dateApplied)) {
    errors.push('Date applied is required');
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(body.dateApplied)) {
    errors.push('Date applied must look like YYYY-MM-DD');
  }

  // Story 6: optional follow-up reminder date (empty means no reminder)
  const hasFollowUp = typeof body.followUpDate === 'string' && body.followUpDate.trim() !== '';
  if (hasFollowUp && !/^\d{4}-\d{2}-\d{2}$/.test(body.followUpDate)) {
    errors.push('Follow-up date must look like YYYY-MM-DD');
  }

  const status = body.status === undefined || body.status === '' ? 'Applied' : body.status;
  if (!STATUSES.includes(status)) {
    errors.push(`Status must be one of: ${STATUSES.join(', ')}`);
  }

  const value = {
    company: isBlank(body.company) ? '' : body.company.trim(),
    title: isBlank(body.title) ? '' : body.title.trim(),
    dateApplied: body.dateApplied,
    link: typeof body.link === 'string' ? body.link.trim() : '',
    notes: typeof body.notes === 'string' ? body.notes.trim() : '',
    followUpDate: hasFollowUp ? body.followUpDate : null,
    status,
  };

  return { errors, value };
}

module.exports = { STATUSES, validateApplication };
