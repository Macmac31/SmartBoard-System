exports.notFound = (req, res) => res.status(404).json({ error: 'Not found.' });
exports.errorHandler = (err, req, res, next) => {
  if (err.status) return res.status(err.status).json({ error: err.message });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Bad request.' });
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'That record already exists.' });
  console.error(err); res.status(500).json({ error: 'Server error. Check the server console.' });
};
