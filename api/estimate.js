const { handleEstimate } = require("../lib/estimate");

module.exports = async function handler(req, res) {
  try {
    const result = await handleEstimate(req);
    res.statusCode = result.status;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify(result.body));
  } catch {
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ ok: false, error: "The estimate request could not be processed." }));
  }
};
