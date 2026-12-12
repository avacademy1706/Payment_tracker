import { Router } from "express";
import {
  listSchedule,
  createScheduleEntry,
  updateScheduleEntry,
  deleteScheduleEntry,
  raiseScheduleEntry,
} from "../controllers/schedule.controller";
import { validate } from "../middleware/validate.middleware";
import { scheduleInputSchema, scheduleUpdateSchema, scheduleRaiseSchema } from "../validators/schedule.validator";

const router = Router();

router.get("/", listSchedule);
router.post("/", validate(scheduleInputSchema), createScheduleEntry);
router.put("/:id", validate(scheduleUpdateSchema), updateScheduleEntry);
router.delete("/:id", deleteScheduleEntry);
router.post("/:id/raise", validate(scheduleRaiseSchema), raiseScheduleEntry);

export default router;
