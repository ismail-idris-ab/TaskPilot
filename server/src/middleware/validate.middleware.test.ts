import request from "supertest";
import { z } from "zod";

import { createApp } from "../app.js";
import { validateBody } from "./validate.middleware.js";

describe("validate middleware", () => {
  it("removes dangerous object keys and strips unsafe control characters before validation", async () => {
    const app = createApp({
      registerRoutes: (appInstance) => {
        appInstance.post(
          "/api/validation-test",
          validateBody(
            z.object({
              title: z.string(),
              nested: z.object({
                body: z.string()
              })
            })
          ),
          (req, res) => {
            res.json(req.body);
          }
        );
      }
    });

    const response = await request(app)
      .post("/api/validation-test")
      .send({
        title: "Hello\u0000 world",
        nested: {
          body: "Line\u0008 item",
          prototype: "remove me",
          $where: "this.password",
          "profile.name": "remove me"
        },
        $or: [{ email: { $ne: null } }],
        constructor: {
          prototype: {
            polluted: true
          }
        }
      });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      title: "Hello world",
      nested: {
        body: "Line item"
      }
    });
  });

  it("removes Mongo operator and dotted-path keys before permissive validation", async () => {
    const app = createApp({
      registerRoutes: (appInstance) => {
        appInstance.post("/api/permissive-validation-test", validateBody(z.record(z.unknown())), (req, res) => {
          res.json(req.body);
        });
      }
    });

    const response = await request(app)
      .post("/api/permissive-validation-test")
      .send({
        name: "TaskPilot",
        $where: "this.password",
        "profile.name": "Injected",
        nested: {
          body: "Safe",
          $ne: null
        }
      });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      name: "TaskPilot",
      nested: {
        body: "Safe"
      }
    });
  });
});
