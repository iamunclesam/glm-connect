export const env = {
  get mongodbUri(): string | undefined {
    const uri = process.env.MONGODB_URI?.trim();
    return uri ? uri : undefined;
  },
  get adminJwtSecret(): string {
    return (
      process.env.ADMIN_JWT_SECRET?.trim() ||
      "glm-connect-dev-secret-change-in-production-2026"
    );
  },
  get adminSeedName(): string {
    return process.env.ADMIN_NAME?.trim() || "GLM Administrator";
  },
  get adminSeedEmail(): string {
    return (process.env.ADMIN_EMAIL?.trim() || "admin@glmconnect.org").toLowerCase();
  },
  get adminSeedPassword(): string {
    return process.env.ADMIN_PASSWORD?.trim() || "GLMConnect2026!";
  },
  get siteUrl(): string {
    return process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";
  },
};

