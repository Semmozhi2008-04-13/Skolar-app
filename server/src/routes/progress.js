import express from "express";

function findOrCreateRecord(records, learnerId, courseId) {
  let record = records.find(
    (item) => item.learnerId === learnerId && item.courseId === courseId,
  );
  if (!record) {
    record = {
      learnerId,
      courseId,
      completedTopicIds: [],
      lastStudiedTopicId: null,
      updatedAt: new Date().toISOString(),
    };
    records.push(record);
  }
  return record;
}

export function createProgressRouter(storage) {
  const router = express.Router();

  router.get("/", (_req, res) => {
    res.json({ records: storage.getState().progress.records });
  });

  router.put("/last-studied", (req, res) => {
    const { learnerId, courseId, topicId } = req.body ?? {};
    if (!learnerId || !courseId || !topicId) {
      return res
        .status(400)
        .json({ error: "learnerId, courseId, and topicId are required." });
    }
    const record = storage.update((state) => {
      const entry = findOrCreateRecord(
        state.progress.records,
        learnerId,
        courseId,
      );
      entry.lastStudiedTopicId = topicId;
      entry.updatedAt = new Date().toISOString();
      return entry;
    });
    return res.json({ record });
  });

  router.put("/toggle-completed", (req, res) => {
    const { learnerId, courseId, topicId, completed } = req.body ?? {};
    if (!learnerId || !courseId || !topicId) {
      return res
        .status(400)
        .json({ error: "learnerId, courseId, and topicId are required." });
    }
    const record = storage.update((state) => {
      const entry = findOrCreateRecord(
        state.progress.records,
        learnerId,
        courseId,
      );
      const set = new Set(entry.completedTopicIds);
      const shouldComplete = completed ?? !set.has(topicId);
      if (shouldComplete) {
        set.add(topicId);
      } else {
        set.delete(topicId);
      }
      entry.completedTopicIds = Array.from(set);
      entry.lastStudiedTopicId = topicId;
      entry.updatedAt = new Date().toISOString();
      return entry;
    });
    return res.json({ record });
  });

  router.delete("/:learnerId/:courseId", (req, res) => {
    const { learnerId, courseId } = req.params;
    storage.update((state) => {
      state.progress.records = state.progress.records.filter(
        (item) => !(item.learnerId === learnerId && item.courseId === courseId),
      );
    });
    return res.status(204).send();
  });

  return router;
}
