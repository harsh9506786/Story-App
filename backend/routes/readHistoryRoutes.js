const express = require("express");
const router = express.Router();
const { recordRead, getReadCount } = require("../controllers/readHistoryController");

router.post("/", recordRead);
router.get("/:userId/count", getReadCount);

module.exports = router;