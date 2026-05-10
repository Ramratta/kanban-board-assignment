# Real-Time Collaborative Kanban Board

A full-stack collaborative Kanban board application similar to a simplified Trello/Jira. Users can register, login, create boards, invite members, create lists, manage tasks, drag tasks between lists, and see real-time updates using Socket.IO.

## Features

- User registration and login
- JWT authentication
- Create boards
- Invite members to boards
- Create lists/columns
- Create tasks/cards
- Edit tasks
- Delete tasks
- Drag and drop tasks between lists
- Real-time board updates with Socket.IO
- Protected board, list, and task access

## Tech Stack

### Frontend
- React
- Axios
- React Router
- Socket.IO Client
- @hello-pangea/dnd

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- Socket.IO

## Project Structure

```text
Assignment/
  server/
    middleware/
    models/
    routes/
    server.js
    package.json

  kanban-board/
    frontend/
      public/
      src/
        pages/
        App.js
      package.json
