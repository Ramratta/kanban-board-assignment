const express = require("express");

const List = require("../models/List");
const Board = require("../models/Board");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();




// CREATE LIST
router.post("/", authMiddleware, async (req, res) => {
  try {

    const { title, boardId, position } = req.body;


    const board = await Board.findOne({
    _id: boardId,
    members: req.userId,
    });

    if (!board) {
  return res.status(403).json({
    message: "Access denied",
    });
  }

    const list = await List.create({
      title,
      board: boardId,
      position,
    });

    res.status(201).json(list);

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});




// GET LISTS OF A BOARD
router.get("/:boardId", authMiddleware, async (req, res) => {
  try {
    const board = await Board.findOne({
      _id: req.params.boardId,
      members: req.userId,
    });

    if (!board) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    const lists = await List.find({
      board: req.params.boardId,
    }).sort({ position: 1 });

    res.json(lists);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});


module.exports = router;