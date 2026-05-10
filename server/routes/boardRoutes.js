const express = require("express");

const Board = require("../models/Board");
const User = require("../models/User");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();


// CREATE BOARD
router.post("/", authMiddleware, async (req, res) => {

  try {

    // console.log(req.body);

    const board = await Board.create({
      name: req.body.name,
      owner: req.userId,
      members: [req.userId],
    });

    res.status(201).json(board);

  } catch (error) {

    // console.log(error);

    res.status(500).json({
      message: error.message,
    });
  }
});

//invite member to boards
router.post("/:id/invite", authMiddleware, async (req, res) => {
  try {
    const { email } = req.body;

    const board = await Board.findOne({
      _id: req.params.id,
      owner: req.userId,
    });

    if (!board) {
      return res.status(403).json({
        message: "Only board owner can invite members",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const alreadyMember = board.members.some(
      (memberId) => memberId.toString() === user._id.toString()
    );

    if (alreadyMember) {
      return res.status(400).json({
        message: "User already a member",
      });
    }

    board.members.push(user._id);
    await board.save();

    res.json({
      message: "Member invited successfully",
      board,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

// GET ALL BOARDS
router.get("/", authMiddleware, async (req, res) => {

  try {

    // console.log("USER ID:", req.userId);

    const boards = await Board.find({
           members: req.userId,
   });


    res.json(boards);

  } catch (error) {

    // console.log(error);

    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;