import express from "express";
import {
  getTheatres,
  getTheatreById,
  addTheatre,
  updateTheatre,
  deleteTheatre
} from "../Controllers/theatreController.js";
import { protectAdmin } from "../middleware/auth.js";

const theatreRouter = express.Router();

// Public routes
theatreRouter.get("/all", getTheatres);
theatreRouter.get("/:id", getTheatreById);

// Admin-protected routes
theatreRouter.post("/add", protectAdmin, addTheatre);
theatreRouter.put("/:id", protectAdmin, updateTheatre);
theatreRouter.delete("/:id", protectAdmin, deleteTheatre);

export default theatreRouter;
