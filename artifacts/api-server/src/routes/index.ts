import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import districtsRouter from "./districts";
import patientsRouter from "./patients";
import examinationsRouter from "./examinations";
import spectaclesRouter from "./spectacles";
import reportsRouter from "./reports";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/dashboard", dashboardRouter);
router.use("/districts", districtsRouter);
router.use("/patients", patientsRouter);
router.use("/examinations", examinationsRouter);
router.use("/spectacles", spectaclesRouter);
router.use("/reports", reportsRouter);

export default router;
