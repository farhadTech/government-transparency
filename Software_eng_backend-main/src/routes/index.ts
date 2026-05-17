import { Application }
  from "express";

import authRoutes
  from "./auth.routes";

import userRoutes
  from "./user.routes";

import emergencyRoutes
  from "./emergency.routes";

export const registerRoutes =
  ( app: Application ): void => {

    app.use(
      "/api/auth",
      authRoutes
    );

    app.use(
      "/api/users",
      userRoutes
    );

    // Emergency routes
    app.use(
      "/api/emergency",
      emergencyRoutes
    );
  };