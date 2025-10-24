const chaiHttp = require("chai-http");
const chai = require("chai");
const assert = chai.assert;
const server = require("../server");

chai.use(chaiHttp);

let deleteID;

suite("Functional Tests", function () {
  this.timeout(5000); // tránh timeout khi MongoDB load chậm

  suite("Routing Tests", function () {
    // ======== POST TESTS ========
    suite("POST /api/issues/{project}", function () {
      test("Create an issue with every field", function (done) {
        chai
          .request(server)
          .post("/api/issues/projects")
          .set("content-type", "application/json")
          .send({
            issue_title: "Issue",
            issue_text: "Functional Test",
            created_by: "fCC",
            assigned_to: "Dom",
            status_text: "Not Done",
          })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.isObject(res.body);
            assert.property(res.body, "_id");
            deleteID = res.body._id;

            assert.equal(res.body.issue_title, "Issue");
            assert.equal(res.body.issue_text, "Functional Test");
            assert.equal(res.body.created_by, "fCC");
            assert.equal(res.body.assigned_to, "Dom");
            assert.equal(res.body.status_text, "Not Done");
            done();
          });
      });

      test("Create an issue with only required fields", function (done) {
        chai
          .request(server)
          .post("/api/issues/projects")
          .set("content-type", "application/json")
          .send({
            issue_title: "Issue",
            issue_text: "Functional Test",
            created_by: "fCC",
          })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.body.issue_title, "Issue");
            assert.equal(res.body.issue_text, "Functional Test");
            assert.equal(res.body.created_by, "fCC");
            assert.equal(res.body.assigned_to, "");
            assert.equal(res.body.status_text, "");
            done();
          });
      });

      test("Create an issue with missing required fields", function (done) {
        chai
          .request(server)
          .post("/api/issues/projects")
          .set("content-type", "application/json")
          .send({
            issue_title: "",
            issue_text: "",
            created_by: "fCC",
          })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.deepEqual(res.body, { error: "required field(s) missing" });
            done();
          });
      });
    });

    // ======== GET TESTS ========
    suite("GET /api/issues/{project}", function () {
      test("View issues on a project", function (done) {
        chai
          .request(server)
          .get("/api/issues/projects")
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.isArray(res.body);
            done();
          });
      });

      test("View issues on a project with one filter", function (done) {
        chai
          .request(server)
          .get("/api/issues/projects")
          .query({ open: true })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.isArray(res.body);
            res.body.forEach((i) => assert.property(i, "open"));
            done();
          });
      });

      test("View issues on a project with multiple filters", function (done) {
        chai
          .request(server)
          .get("/api/issues/projects")
          .query({ open: true, created_by: "fCC" })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.isArray(res.body);
            done();
          });
      });
    });

    // ======== PUT TESTS ========
    suite("PUT /api/issues/{project}", function () {
      test("Update one field on an issue", function (done) {
        chai
          .request(server)
          .put("/api/issues/projects")
          .send({ _id: deleteID, issue_title: "updated title" })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.deepEqual(res.body, { result: "successfully updated", _id: deleteID });
            done();
          });
      });

      test("Update multiple fields on an issue", function (done) {
        chai
          .request(server)
          .put("/api/issues/projects")
          .send({
            _id: deleteID,
            issue_title: "updated again",
            issue_text: "new text",
          })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.deepEqual(res.body, { result: "successfully updated", _id: deleteID });
            done();
          });
      });

      test("Update an issue with missing _id", function (done) {
        chai
          .request(server)
          .put("/api/issues/projects")
          .send({ issue_title: "missing id" })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.deepEqual(res.body, { error: "missing _id" });
            done();
          });
      });

      test("Update an issue with no fields to update", function (done) {
        chai
          .request(server)
          .put("/api/issues/projects")
          .send({ _id: deleteID })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.body.error, "no update field(s) sent");
            assert.equal(res.body._id, deleteID);
            done();
          });
      });

      test("Update an issue with an invalid _id", function (done) {
        chai
          .request(server)
          .put("/api/issues/projects")
          .send({
            _id: "invalidid12345",
            issue_title: "fail update",
          })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.body.error, "could not update");
            done();
          });
      });
    });

    // ======== DELETE TESTS ========
    suite("DELETE /api/issues/{project}", function () {
      test("Delete an issue", function (done) {
        chai
          .request(server)
          .delete("/api/issues/projects")
          .send({ _id: deleteID })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.deepEqual(res.body, { result: "successfully deleted", _id: deleteID });
            done();
          });
      });

      test("Delete an issue with an invalid _id", function (done) {
        chai
          .request(server)
          .delete("/api/issues/projects")
          .send({ _id: "invalidid12345" })
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.body.error, "could not delete");
            done();
          });
      });

      test("Delete an issue with missing _id", function (done) {
        chai
          .request(server)
          .delete("/api/issues/projects")
          .send({})
          .end(function (err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.body.error, "missing _id");
            done();
          });
      });
    });
  });
});
