import express from "express";
import complaintcontroller from "../controllers/complaint.controller.js";
const {getComplaints,postComplaints,putComplaints,deleteComplaints} = complaintcontroller;
const router = express.Router();

router.get("/",getComplaints);
router.post("/",postComplaints);
router.put("/:id",putComplaints);
router.delete("/:id",deleteComplaints);

export default router;