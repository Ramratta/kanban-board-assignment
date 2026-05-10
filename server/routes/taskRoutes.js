const express = require("express");

const Task = require("../models/Task");
const List = require("../models/List");
const Board = require("../models/Board");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();


// CREATE TASK
router.post("/", authMiddleware, async (req, res) => {
  try {
    const {
      title,
      description,
      listId,
      position,
    } = req.body;

    const list = await List.findById(listId);

    if (!list) {
      return res.status(404).json({
        message: "List not found",
      });
    }

    const board = await Board.findOne({
      _id: list.board,
      members: req.userId,
    });

    if (!board) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    const task = await Task.create({
      title,
      description,
      list: listId,
      position,
    });

    const io = req.app.get("io");
    io.to(board._id.toString()).emit("boardUpdated");

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});






// GET TASKS OF A LIST
router.get("/:listId", authMiddleware, async (req, res) => {
  try {
    const list = await List.findById(req.params.listId);

    if (!list) {
      return res.status(404).json({
        message: "List not found",
      });
    }

    const board = await Board.findOne({
      _id: list.board,
      members: req.userId,
    });

    if (!board) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    const tasks = await Task.find({
      list: req.params.listId,
    }).sort({ position: 1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});


// MOVE / UPDATE TASK
router.patch("/:id", authMiddleware, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    const oldList = await List.findById(task.list);

    if (!oldList) {
      return res.status(404).json({
        message: "List not found",
      });
    }

    const oldBoard = await Board.findOne({
      _id: oldList.board,
      members: req.userId,
    });

    if (!oldBoard) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    const updateData = {};

    if (req.body.title !== undefined) {
      updateData.title = req.body.title;
    }

    if (req.body.description !== undefined) {
      updateData.description = req.body.description;
    }

    if (req.body.assignedTo !== undefined) {
      updateData.assignedTo = req.body.assignedTo;
    }

    if (req.body.dueDate !== undefined) {
      updateData.dueDate = req.body.dueDate;
    }

    if (req.body.position !== undefined) {
      updateData.position = req.body.position;
    }

    if (req.body.listId !== undefined) {
      const newList = await List.findById(req.body.listId);

      if (!newList) {
        return res.status(404).json({
          message: "Target list not found",
        });
      }

      const newBoard = await Board.findOne({
        _id: newList.board,
        members: req.userId,
      });

      if (!newBoard) {
        return res.status(403).json({
          message: "Access denied",
        });
      }

      updateData.list = req.body.listId;
    }

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    const io = req.app.get("io");
    io.to(oldBoard._id.toString()).emit("boardUpdated");

    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});


// DELETE TASK
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    const list = await List.findById(task.list);

    if (!list) {
      return res.status(404).json({
        message: "List not found",
      });
    }

    const board = await Board.findOne({
      _id: list.board,
      members: req.userId,
    });

    if (!board) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    await Task.findByIdAndDelete(req.params.id);

    const io = req.app.get("io");
    io.to(board._id.toString()).emit("boardUpdated");

    res.json({
      message: "Task deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;
