function checkId(req, res, next, id) {
  if (!/^\d+$/.test(id)) {
    return res.status(400).json({ error: "The id must be a number" });
  }
  next();
}

function notFound(req, res) {
  res.status(404).json({ error: "This address does not exist" });
}

// Express sends every error thrown in a route here
function errorHandler(err, req, res, next) {
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ error: "The request could not be read" });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server" });
}

module.exports = { checkId, notFound, errorHandler };
