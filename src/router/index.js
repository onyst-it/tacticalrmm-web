import {
  createRouter,
  createMemoryHistory,
  createWebHistory,
  createWebHashHistory,
} from "vue-router";

import routes from "./routes";

// useful for importing router outside of vue components
// import {router} from "@/router"
export const router = new createRouter({
  routes,
  history: createWebHistory(process.env.VUE_ROUTER_BASE),
});

export default function (/* { store } */) {
  const createHistory = process.env.SERVER
    ? createMemoryHistory
    : process.env.VUE_ROUTER_MODE === "history"
      ? createWebHistory
      : createWebHashHistory;

  const Router = new createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,
    history: createHistory(
      process.env.MODE === "ssr" ? void 0 : process.env.VUE_ROUTER_BASE,
    ),
  });

  // The axios boot file registers the server-backed guard before initial navigation.
  return Router;
}
