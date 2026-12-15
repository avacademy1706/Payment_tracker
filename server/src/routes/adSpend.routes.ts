import { Router } from "express";
import { listAdSpend, createAdSpend, deleteAdSpend } from "../controllers/adSpend.controller";
import { validate } from "../middleware/validate.middleware";
import { adSpendInputSchema } from "../validators/adSpend.validator";

const router = Router();

router.get("/", listAdSpend);
router.post("/", validate(adSpendInputSchema), createAdSpend);
router.delete("/:id", deleteAdSpend);

export default router;
