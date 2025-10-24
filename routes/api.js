"use strict";
const mongoose = require("mongoose");
const { Issue, Project } = require("../models");
const { Types } = mongoose;
const ObjectId = Types.ObjectId;

module.exports = function (app) {
  app
    .route("/api/issues/:project")

    // ======== GET ========
   .get(async (req, res) => {
  const projectName = req.params.project;
  const filters = req.query;

  try {
    const project = await Project.findOne({ name: projectName });
    if (!project) return res.json([]);

    let issues = project.issues;

    // Lọc theo các query được truyền
    for (let key in filters) {
      issues = issues.filter((issue) => {
        // chuyển open thành boolean để so sánh đúng
        if (key === "open") return issue.open === (filters[key] === "true");
        return issue[key] == filters[key];
      });
    }

    return res.json(issues);
  } catch (err) {
    console.error("GET error:", err);
    res.status(500).json({ error: "Server error while fetching issues" });
  }
})


    // ======== POST ========
    .post(async (req, res) => {
      const projectName = req.params.project;
      const { issue_title, issue_text, created_by, assigned_to, status_text } = req.body;

      if (!issue_title || !issue_text || !created_by) {
        return res.json({ error: "required field(s) missing" });
      }

      try {
        const newIssue = new Issue({
          issue_title,
          issue_text,
          created_by,
          assigned_to: assigned_to || "",
          status_text: status_text || "",
          open: true,
          created_on: new Date(),
          updated_on: new Date(),
        });

        let project = await Project.findOne({ name: projectName });
        if (!project) project = new Project({ name: projectName, issues: [] });

        project.issues.push(newIssue);
        await project.save();

        res.json(newIssue);
      } catch (err) {
        console.error("POST error:", err);
        res.status(500).json({ error: "could not create new issue" });
      }
    })

    // ======== PUT ========
.put(async (req, res) => {
  const projectName = req.params.project;
  const { _id, ...fields } = req.body;

  if (!_id) return res.json({ error: "missing _id" });

  // loại bỏ field rỗng hoặc undefined
  const updates = {};
  for (let key in fields) {
    if (fields[key] !== "" && fields[key] !== undefined) {
      updates[key] = fields[key];
    }
  }

  if (Object.keys(updates).length === 0) {
    return res.json({ error: "no update field(s) sent", _id });
  }

  updates.updated_on = new Date();

  try {
    const project = await Project.findOne({ name: projectName });
    if (!project) return res.json({ error: "could not update", _id });

    const issue = project.issues.id(_id);
    if (!issue) return res.json({ error: "could not update", _id });

    Object.assign(issue, updates);
    await project.save();

    res.json({ result: "successfully updated", _id });
  } catch (err) {
    console.error("PUT error:", err);
    res.json({ error: "could not update", _id });
  }
})


    // ======== DELETE ========
    .delete(async (req, res) => {
      const projectName = req.params.project;
      const { _id } = req.body;

      if (!_id) return res.json({ error: "missing _id" });

      try {
        const project = await Project.findOne({ name: projectName });
        if (!project) return res.json({ error: "could not delete", _id });

        const issue = project.issues.id(_id);
        if (!issue) return res.json({ error: "could not delete", _id });

        issue.deleteOne();
        await project.save();

        res.json({ result: "successfully deleted", _id });
      } catch (err) {
        console.error("DELETE error:", err);
        res.json({ error: "could not delete", _id });
      }
    });
};
