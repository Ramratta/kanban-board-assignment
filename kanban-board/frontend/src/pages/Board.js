/* eslint-disable react-hooks/exhaustive-deps */

import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import axios from "axios";
import {
  DragDropContext,
  Droppable,
  Draggable,
} from "@hello-pangea/dnd";
const socket = io("http://localhost:5000");



function Board() {
  const [boards, setBoards] = useState([]);
  const [boardName, setBoardName] = useState("");

  const [lists, setLists] = useState([]);
  const [listTitle, setListTitle] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");


  const [selectedBoard, setSelectedBoard] = useState(null);

  const [tasksByList, setTasksByList] = useState({});
  const [taskTitles, setTaskTitles] = useState({});

  const token = localStorage.getItem("token");

  const fetchBoards = async () => {
    try {
      const res = await axios.get("http://localhost:5000/boards", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setBoards(res.data);

      if (res.data.length > 0) {
        setSelectedBoard(res.data[0]);
        fetchLists(res.data[0]._id);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const fetchLists = async (boardId) => {
    try {
      const res = await axios.get(
        `http://localhost:5000/lists/${boardId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setLists(res.data);

      const taskData = {};

      for (const list of res.data) {
        const taskRes = await axios.get(
          `http://localhost:5000/tasks/${list._id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        taskData[list._id] = taskRes.data;
      }

      setTasksByList(taskData);
    } catch (error) {
      console.log(error);
    }
  };

  const createBoard = async () => {
    if (!boardName.trim()) {
      alert("Please enter board name");
      return;
    }

    try {
      await axios.post(
        "http://localhost:5000/boards",
        {
          name: boardName,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setBoardName("");
      fetchBoards();
    } catch (error) {
      console.log(error);
    }
  };

  const createList = async () => {
    if (!selectedBoard) {
      alert("Please select a board first");
      return;
    }

    if (!listTitle.trim()) {
      alert("Please enter list title");
      return;
    }

    try {
      await axios.post(
        "http://localhost:5000/lists",
        {
          title: listTitle,
          boardId: selectedBoard._id,
          position: lists.length,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setListTitle("");
      fetchLists(selectedBoard._id);
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Something went wrong");
    }
  };

  const inviteMember = async () => {
    if (!selectedBoard) {
      alert("Please select a board first");
      return;
    }

    if (!inviteEmail.trim()) {
      alert("Please enter member email");
      return;
    }

    try {
      await axios.post(
        `http://localhost:5000/boards/${selectedBoard._id}/invite`,
        {
          email: inviteEmail,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("Member invited successfully");
      setInviteEmail("");
      fetchBoards();
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Something went wrong");
    }
  };

  const createTask = async (listId) => {
    const title = taskTitles[listId];

    if (!title || !title.trim()) {
      alert("Please enter task title");
      return;
    }

    try {
      await axios.post(
        "http://localhost:5000/tasks",
        {
          title,
          description: "",
          listId,
          position: tasksByList[listId]?.length || 0,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setTaskTitles({
        ...taskTitles,
        [listId]: "",
      });

      fetchLists(selectedBoard._id);
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Something went wrong");
    }
  };

  const editTask = async (task) => {
    const newTitle = prompt("Edit task title", task.title);

    if (!newTitle || !newTitle.trim()) {
      return;
    }

    try {
      await axios.patch(
        `http://localhost:5000/tasks/${task._id}`,
        {
          title: newTitle,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      fetchLists(selectedBoard._id);
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Something went wrong");
    }
  };

  const deleteTask = async (taskId) => {
    try {
      await axios.delete(
        `http://localhost:5000/tasks/${taskId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      fetchLists(selectedBoard._id);
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Something went wrong");
    }
  };
   


  const onDragEnd = async (result) => {
    const { source, destination, draggableId } = result;

    if (!destination) {
      return;
    }

    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }

    const sourceListId = source.droppableId;
    const destinationListId = destination.droppableId;

    const sourceTasks = Array.from(tasksByList[sourceListId] || []);
    const destinationTasks =
      sourceListId === destinationListId
        ? sourceTasks
        : Array.from(tasksByList[destinationListId] || []);

    const [movedTask] = sourceTasks.splice(source.index, 1);

    destinationTasks.splice(destination.index, 0, movedTask);

    setTasksByList({
      ...tasksByList,
      [sourceListId]: sourceTasks,
      [destinationListId]: destinationTasks,
    });

    try {
      await axios.patch(
        `http://localhost:5000/tasks/${draggableId}`,
        {
          listId: destinationListId,
          position: destination.index,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      fetchLists(selectedBoard._id);
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Something went wrong");
      fetchLists(selectedBoard._id);
    }
  };

  const logout = () => {
  localStorage.removeItem("token");
  window.location.href = "/";
};

useEffect(() => {
  fetchBoards();
}, []);
  

  useEffect(() => {
  if (!selectedBoard) {
    return;
  }

  socket.emit("joinBoard", selectedBoard._id);

  socket.on("boardUpdated", () => {
    fetchLists(selectedBoard._id);
  });

  return () => {
    socket.off("boardUpdated");
  };
}, [selectedBoard]);



  return (
    <div style={{ padding: 40 }}>
      <h1>Kanban Boards</h1>

      <button onClick={logout}>
      Logout
      </button>

      <br/>
      <br/>

      <input
        type="text"
        placeholder="Enter board name"
        value={boardName}
        onChange={(e) => setBoardName(e.target.value)}
      />

      <button onClick={createBoard}>
        Create Board
      </button>

      <hr />

      <h2>Boards</h2>

      {boards.map((board) => (
        <div
          key={board._id}
          onClick={() => {
            setSelectedBoard(board);
            fetchLists(board._id);
          }}
          style={{
            padding: 10,
            border:
              selectedBoard?._id === board._id
                ? "2px solid blue"
                : "1px solid black",
            marginBottom: 10,
            cursor: "pointer",
          }}
        >
          <h3>{board.name}</h3>
          <p>{board._id}</p>
        </div>
      ))}

      <hr />

      <h2>
        Lists {selectedBoard ? `- ${selectedBoard.name}` : ""}
      </h2>

      
       <input
        type="email"
        placeholder="Invite member email"
        value={inviteEmail}
        onChange={(e) => setInviteEmail(e.target.value)}
      />

      <button onClick={inviteMember}>
        Invite Member
      </button>

      <br />
      <br />

      <input
        type="text"
        placeholder="Enter list title"
        value={listTitle}
        onChange={(e) => setListTitle(e.target.value)}
      />

      <button onClick={createList}>
        Create List
      </button>

      <br />
      <br />

      <DragDropContext onDragEnd={onDragEnd}>
        <div
          style={{
            display: "flex",
            gap: "20px",
          }}
        >
          {lists.map((list) => (
            <Droppable droppableId={list._id} key={list._id}>
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  style={{
                    width: "250px",
                    minHeight: "300px",
                    border: "1px solid gray",
                    padding: "10px",
                  }}
                >
                  <h3>{list.title}</h3>

                  <input
                    type="text"
                    placeholder="Enter task title"
                    value={taskTitles[list._id] || ""}
                    onChange={(e) =>
                      setTaskTitles({
                        ...taskTitles,
                        [list._id]: e.target.value,
                      })
                    }
                  />

                  <button onClick={() => createTask(list._id)}>
                    Add Task
                  </button>

                  <br />
                  <br />

                  {(tasksByList[list._id] || []).map((task, index) => (
                    <Draggable
                      draggableId={task._id}
                      index={index}
                      key={task._id}
                    >
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          style={{
                            border: "1px solid #ccc",
                            padding: "8px",
                            marginBottom: "8px",
                            backgroundColor: "#f5f5f5",
                            ...provided.draggableProps.style,
                          }}
                        >
                          <strong>{task.title}</strong>
                          <p>{task.description}</p>

                          <button onClick={() => editTask(task)}>
                            Edit
                          </button>

                          <button onClick={() => deleteTask(task._id)}>
                            Delete
                          </button>
                        </div>
                      )}
                    </Draggable>
                  ))}

                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
}


export default Board;
