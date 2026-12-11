import express from "express";
import {
  VALID_LEVELS,
  arrayMove,
  validateCourseForPublish,
} from "../storage.js";

function findChapter(course, chapterId) {
  return course?.chapters?.find((c) => c.id === chapterId) ?? null;
}

function findSection(course, chapterId, sectionId) {
  return (
    findChapter(course, chapterId)?.sections?.find((s) => s.id === sectionId) ??
    null
  );
}

function findTopic(course, chapterId, sectionId, topicId) {
  return (
    findSection(course, chapterId, sectionId)?.topics?.find(
      (t) => t.id === topicId,
    ) ?? null
  );
}

export function createCoursesRouter(storage) {
  const router = express.Router();

  router.get("/", (_req, res) => {
    res.json({ courses: storage.getState().courses.courses });
  });

  router.get("/:courseId", (req, res) => {
    const course = storage
      .getState()
      .courses.courses.find((c) => c.id === req.params.courseId);
    if (!course) {
      return res.status(404).json({ error: "Course not found." });
    }
    return res.json({ course });
  });

  router.post("/", (req, res) => {
    const body = req.body ?? {};
    if (!body.title || typeof body.title !== "string" || !body.title.trim()) {
      return res.status(400).json({ error: "Course title is required." });
    }
    const level = VALID_LEVELS.includes(body.level) ? body.level : "Beginner";
    const now = new Date().toISOString();
    const course = {
      id: body.id || `course-${Date.now()}`,
      title: body.title.trim(),
      description: (body.description ?? "").trim(),
      category: (body.category ?? "General").trim() || "General",
      level,
      color: body.color ?? "#4263eb",
      coverImage: body.coverImage?.trim() || undefined,
      creatorId: body.creatorId ?? "user-creator-1",
      creatorName: body.creatorName ?? "Alex Morgan",
      status: body.status === "published" ? "published" : "draft",
      createdAt: body.createdAt ?? now,
      updatedAt: body.updatedAt ?? now,
      publishedAt: body.publishedAt,
      chapters: Array.isArray(body.chapters) ? body.chapters : [],
    };

    storage.update((state) => {
      const idx = state.courses.courses.findIndex((c) => c.id === course.id);
      if (idx >= 0) {
        state.courses.courses[idx] = course;
      } else {
        state.courses.courses.unshift(course);
      }
    });

    return res.status(201).json({ course });
  });

  router.patch("/:courseId", (req, res) => {
    const { courseId } = req.params;
    const changes = req.body ?? {};

    const updated = storage.update((state) => {
      const course = state.courses.courses.find((c) => c.id === courseId);
      if (!course) return null;

      if (changes.title !== undefined) course.title = changes.title.trim();
      if (changes.description !== undefined) {
        course.description = changes.description.trim();
      }
      if (changes.category !== undefined) {
        course.category = changes.category.trim() || "General";
      }
      if (changes.level !== undefined && VALID_LEVELS.includes(changes.level)) {
        course.level = changes.level;
      }
      if (changes.color !== undefined) course.color = changes.color;
      if (changes.coverImage !== undefined) {
        course.coverImage = changes.coverImage?.trim() || undefined;
      }
      if (changes.status !== undefined) course.status = changes.status;
      if (changes.publishedAt !== undefined) {
        course.publishedAt = changes.publishedAt;
      }
      course.updatedAt = changes.updatedAt ?? new Date().toISOString();
      return course;
    });

    if (!updated) {
      return res.status(404).json({ error: "Course not found." });
    }
    return res.json({ course: updated });
  });

  router.post("/:courseId/publish", (req, res) => {
    const { courseId } = req.params;
    const stateCourse = storage
      .getState()
      .courses.courses.find((c) => c.id === courseId);
    if (!stateCourse) {
      return res.status(404).json({ error: "Course not found." });
    }
    const validation = validateCourseForPublish(stateCourse);
    if (!validation.valid) {
      return res.status(400).json({
        error: validation.issues.join(" "),
        issues: validation.issues,
      });
    }

    const updated = storage.update((state) => {
      const course = state.courses.courses.find((c) => c.id === courseId);
      const timestamp = new Date().toISOString();
      course.status = "published";
      course.publishedAt = course.publishedAt ?? timestamp;
      course.updatedAt = timestamp;
      return course;
    });
    return res.json({ course: updated });
  });

  router.post("/:courseId/unpublish", (req, res) => {
    const { courseId } = req.params;
    const updated = storage.update((state) => {
      const course = state.courses.courses.find((c) => c.id === courseId);
      if (!course) return null;
      course.status = "draft";
      course.updatedAt = new Date().toISOString();
      return course;
    });
    if (!updated) {
      return res.status(404).json({ error: "Course not found." });
    }
    return res.json({ course: updated });
  });

  router.delete("/:courseId", (req, res) => {
    const { courseId } = req.params;
    storage.update((state) => {
      state.courses.courses = state.courses.courses.filter(
        (c) => c.id !== courseId,
      );
      state.progress.records = state.progress.records.filter(
        (r) => r.courseId !== courseId,
      );
    });
    return res.status(204).send();
  });

  router.post("/:courseId/chapters", (req, res) => {
    const { courseId } = req.params;
    const chapter = req.body ?? {};
    const added = storage.update((state) => {
      const course = state.courses.courses.find((c) => c.id === courseId);
      if (!course) return null;
      const entry = {
        id: chapter.id || `chapter-${Date.now()}`,
        title: (chapter.title ?? "Untitled Chapter").trim(),
        description: (chapter.description ?? "").trim(),
        sections: Array.isArray(chapter.sections) ? chapter.sections : [],
      };
      course.chapters.push(entry);
      course.updatedAt = new Date().toISOString();
      return entry;
    });
    if (!added) return res.status(404).json({ error: "Course not found." });
    return res.status(201).json({ chapter: added });
  });

  router.put("/:courseId/chapters/reorder", (req, res) => {
    const { courseId } = req.params;
    const { fromIndex, toIndex } = req.body ?? {};
    const ok = storage.update((state) => {
      const course = state.courses.courses.find((c) => c.id === courseId);
      if (!course) return false;
      course.chapters = arrayMove(course.chapters, fromIndex, toIndex);
      course.updatedAt = new Date().toISOString();
      return true;
    });
    if (!ok) return res.status(404).json({ error: "Course not found." });
    return res.json({ ok: true });
  });

  router.patch("/:courseId/chapters/:chapterId", (req, res) => {
    const { courseId, chapterId } = req.params;
    const changes = req.body ?? {};
    const updated = storage.update((state) => {
      const course = state.courses.courses.find((c) => c.id === courseId);
      const chapter = findChapter(course, chapterId);
      if (!chapter) return null;
      if (changes.title !== undefined && changes.title.trim()) {
        chapter.title = changes.title.trim();
      }
      if (changes.description !== undefined) {
        chapter.description = changes.description.trim();
      }
      course.updatedAt = new Date().toISOString();
      return chapter;
    });
    if (!updated) return res.status(404).json({ error: "Chapter not found." });
    return res.json({ chapter: updated });
  });

  router.delete("/:courseId/chapters/:chapterId", (req, res) => {
    const { courseId, chapterId } = req.params;
    storage.update((state) => {
      const course = state.courses.courses.find((c) => c.id === courseId);
      if (!course) return;
      course.chapters = course.chapters.filter((ch) => ch.id !== chapterId);
      course.updatedAt = new Date().toISOString();
    });
    return res.status(204).send();
  });

  router.post("/:courseId/chapters/:chapterId/sections", (req, res) => {
    const { courseId, chapterId } = req.params;
    const section = req.body ?? {};
    const added = storage.update((state) => {
      const course = state.courses.courses.find((c) => c.id === courseId);
      const chapter = findChapter(course, chapterId);
      if (!chapter) return null;
      const entry = {
        id: section.id || `section-${Date.now()}`,
        title: (section.title ?? "Untitled Section").trim(),
        description: (section.description ?? "").trim(),
        topics: Array.isArray(section.topics) ? section.topics : [],
        conceptIds: Array.isArray(section.conceptIds) ? section.conceptIds : [],
      };
      chapter.sections.push(entry);
      course.updatedAt = new Date().toISOString();
      return entry;
    });
    if (!added) return res.status(404).json({ error: "Chapter not found." });
    return res.status(201).json({ section: added });
  });

  router.put("/:courseId/chapters/:chapterId/sections/reorder", (req, res) => {
    const { courseId, chapterId } = req.params;
    const { fromIndex, toIndex } = req.body ?? {};
    const ok = storage.update((state) => {
      const course = state.courses.courses.find((c) => c.id === courseId);
      const chapter = findChapter(course, chapterId);
      if (!chapter) return false;
      chapter.sections = arrayMove(chapter.sections, fromIndex, toIndex);
      course.updatedAt = new Date().toISOString();
      return true;
    });
    if (!ok) return res.status(404).json({ error: "Chapter not found." });
    return res.json({ ok: true });
  });

  router.patch("/:courseId/chapters/:chapterId/sections/:sectionId", (req, res) => {
    const { courseId, chapterId, sectionId } = req.params;
    const changes = req.body ?? {};
    const updated = storage.update((state) => {
      const course = state.courses.courses.find((c) => c.id === courseId);
      const section = findSection(course, chapterId, sectionId);
      if (!section) return null;
      if (changes.title !== undefined && changes.title.trim()) {
        section.title = changes.title.trim();
      }
      if (changes.description !== undefined) {
        section.description = changes.description.trim();
      }
      course.updatedAt = new Date().toISOString();
      return section;
    });
    if (!updated) return res.status(404).json({ error: "Section not found." });
    return res.json({ section: updated });
  });

  router.delete("/:courseId/chapters/:chapterId/sections/:sectionId", (req, res) => {
    const { courseId, chapterId, sectionId } = req.params;
    storage.update((state) => {
      const course = state.courses.courses.find((c) => c.id === courseId);
      const chapter = findChapter(course, chapterId);
      if (!chapter) return;
      chapter.sections = chapter.sections.filter((sec) => sec.id !== sectionId);
      course.updatedAt = new Date().toISOString();
    });
    return res.status(204).send();
  });

  router.post("/:courseId/chapters/:chapterId/sections/:sectionId/topics", (req, res) => {
    const { courseId, chapterId, sectionId } = req.params;
    const topic = req.body ?? {};
    const now = new Date().toISOString();
    const added = storage.update((state) => {
      const course = state.courses.courses.find((c) => c.id === courseId);
      const section = findSection(course, chapterId, sectionId);
      if (!section) return null;
      const entry = {
        id: topic.id || `topic-${Date.now()}`,
        title: (topic.title ?? "Untitled Topic").trim(),
        content: topic.content ?? "",
        conceptIds: Array.isArray(topic.conceptIds) ? topic.conceptIds : [],
        createdAt: topic.createdAt ?? now,
        updatedAt: topic.updatedAt ?? now,
      };
      section.topics.push(entry);
      course.updatedAt = now;
      return entry;
    });
    if (!added) return res.status(404).json({ error: "Section not found." });
    return res.status(201).json({ topic: added });
  });

  router.put(
    "/:courseId/chapters/:chapterId/sections/:sectionId/topics/reorder",
    (req, res) => {
      const { courseId, chapterId, sectionId } = req.params;
      const { fromIndex, toIndex } = req.body ?? {};
      const ok = storage.update((state) => {
        const course = state.courses.courses.find((c) => c.id === courseId);
        const section = findSection(course, chapterId, sectionId);
        if (!section) return false;
        section.topics = arrayMove(section.topics, fromIndex, toIndex);
        course.updatedAt = new Date().toISOString();
        return true;
      });
      if (!ok) return res.status(404).json({ error: "Section not found." });
      return res.json({ ok: true });
    },
  );

  router.patch(
    "/:courseId/chapters/:chapterId/sections/:sectionId/topics/:topicId",
    (req, res) => {
      const { courseId, chapterId, sectionId, topicId } = req.params;
      const changes = req.body ?? {};
      const updated = storage.update((state) => {
        const course = state.courses.courses.find((c) => c.id === courseId);
        const topic = findTopic(course, chapterId, sectionId, topicId);
        if (!topic) return null;
        if (changes.title !== undefined && changes.title.trim()) {
          topic.title = changes.title.trim();
        }
        if (changes.content !== undefined) {
          topic.content = changes.content;
        }
        topic.updatedAt = changes.updatedAt ?? new Date().toISOString();
        course.updatedAt = topic.updatedAt;
        return topic;
      });
      if (!updated) return res.status(404).json({ error: "Topic not found." });
      return res.json({ topic: updated });
    },
  );

  router.delete(
    "/:courseId/chapters/:chapterId/sections/:sectionId/topics/:topicId",
    (req, res) => {
      const { courseId, chapterId, sectionId, topicId } = req.params;
      storage.update((state) => {
        const course = state.courses.courses.find((c) => c.id === courseId);
        const section = findSection(course, chapterId, sectionId);
        if (!section) return;
        section.topics = section.topics.filter((t) => t.id !== topicId);
        course.updatedAt = new Date().toISOString();
      });
      return res.status(204).send();
    },
  );

  router.post(
    "/:courseId/chapters/:chapterId/sections/:sectionId/topics/:topicId/concepts",
    (req, res) => {
      const { courseId, chapterId, sectionId, topicId } = req.params;
      const conceptIds = Array.isArray(req.body?.conceptIds)
        ? req.body.conceptIds
        : [];
      const updated = storage.update((state) => {
        const course = state.courses.courses.find((c) => c.id === courseId);
        const topic = findTopic(course, chapterId, sectionId, topicId);
        if (!topic) return null;
        topic.conceptIds = Array.from(
          new Set([...(topic.conceptIds ?? []), ...conceptIds]),
        );
        topic.updatedAt = new Date().toISOString();
        course.updatedAt = topic.updatedAt;
        return topic.conceptIds;
      });
      if (!updated) return res.status(404).json({ error: "Topic not found." });
      return res.json({ conceptIds: updated });
    },
  );

  router.delete(
    "/:courseId/chapters/:chapterId/sections/:sectionId/topics/:topicId/concepts/:conceptId",
    (req, res) => {
      const { courseId, chapterId, sectionId, topicId, conceptId } = req.params;
      storage.update((state) => {
        const course = state.courses.courses.find((c) => c.id === courseId);
        const topic = findTopic(course, chapterId, sectionId, topicId);
        if (!topic) return;
        topic.conceptIds = (topic.conceptIds ?? []).filter(
          (id) => id !== conceptId,
        );
        topic.updatedAt = new Date().toISOString();
        course.updatedAt = topic.updatedAt;
      });
      return res.status(204).send();
    },
  );

  router.put(
    "/:courseId/chapters/:chapterId/sections/:sectionId/topics/:topicId/concepts/replace",
    (req, res) => {
      const { courseId, chapterId, sectionId, topicId } = req.params;
      const { oldConceptId, newConceptId } = req.body ?? {};
      const updated = storage.update((state) => {
        const course = state.courses.courses.find((c) => c.id === courseId);
        const topic = findTopic(course, chapterId, sectionId, topicId);
        if (!topic) return null;
        const nextIds = (topic.conceptIds ?? []).map((id) =>
          id === oldConceptId ? newConceptId : id,
        );
        topic.conceptIds = Array.from(new Set(nextIds));
        topic.updatedAt = new Date().toISOString();
        course.updatedAt = topic.updatedAt;
        return topic.conceptIds;
      });
      if (!updated) return res.status(404).json({ error: "Topic not found." });
      return res.json({ conceptIds: updated });
    },
  );

  router.put(
    "/:courseId/chapters/:chapterId/sections/:sectionId/topics/:topicId/concepts/reorder",
    (req, res) => {
      const { courseId, chapterId, sectionId, topicId } = req.params;
      const { fromIndex, toIndex } = req.body ?? {};
      const updated = storage.update((state) => {
        const course = state.courses.courses.find((c) => c.id === courseId);
        const topic = findTopic(course, chapterId, sectionId, topicId);
        if (!topic) return null;
        topic.conceptIds = arrayMove(topic.conceptIds ?? [], fromIndex, toIndex);
        topic.updatedAt = new Date().toISOString();
        course.updatedAt = topic.updatedAt;
        return topic.conceptIds;
      });
      if (!updated) return res.status(404).json({ error: "Topic not found." });
      return res.json({ conceptIds: updated });
    },
  );

  return router;
}
