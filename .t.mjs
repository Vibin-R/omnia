import { encode } from "next-auth/jwt";
console.log(await encode({ token: { name: "Test User", email: "test@example.com", sub: "test" }, secret: "local-visual-test-secret-only", salt: "authjs.session-token" }));
