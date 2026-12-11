import express from "express";
import { DEMO_PROFILES } from "../storage.js";

export function createAuthRouter(storage) {
  const router = express.Router();

  router.get("/", (_req, res) => {
    res.json(storage.getState().auth);
  });

  router.put("/current-user", (req, res) => {
    const userId = req.body?.userId;
    const matched = DEMO_PROFILES.find((p) => p.id === userId);
    if (!matched) {
      return res.status(404).json({ error: "User profile not found." });
    }

    const auth = storage.update((state) => {
      state.auth.currentUser = matched;
      state.auth.availableProfiles = DEMO_PROFILES;
      return state.auth;
    });
    return res.json(auth);
  });

  return router;
}
