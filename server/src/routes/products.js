import { Router } from "express";
import Product from "../models/Product.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const { search = "", category = "" } = req.query;
    const filter = {};
    if (search) filter.name = { $regex: search, $options: "i" };
    if (category && category !== "All") filter.category = category;
    res.json(await Product.find(filter).sort({ featured: -1, createdAt: -1 }));
  } catch (err) { next(err); }
});

router.get("/categories", async (_req, res, next) => {
  try { res.json(["All", ...await Product.distinct("category")]); }
  catch (err) { next(err); }
});

export default router;
