import { createBrowserRouter } from "react-router";
import Landing from "./features/auth/pages/Landing";
import Login from "./features/auth/pages/Login";
import Register from "./features/auth/pages/Register";
import Pricing from "./features/auth/pages/Pricing";
import MockStart from "./features/auth/pages/MockStart";
import MockSession from "./features/auth/pages/MockSession";
import MockProgress from "./features/auth/pages/MockProgress";
import Home from "./features/auth/interview/pages/Home";
import Protected from "./features/auth/components/Protected";
import Interview from "./features/auth/interview/pages/Interview";
import SkillAssessment from "./features/auth/pages/SkillAssessment";
import MyPlan from "./features/auth/pages/MyPlan";
import Readiness from "./features/auth/pages/Readiness";
import NotFound from "./features/auth/pages/NotFound";
import Practice from "./features/auth/pages/Practice";
import PracticeTest from "./features/auth/pages/PracticeTest";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Landing />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "/pricing",
    element: (
      <Protected>
        <Pricing />
      </Protected>
    ),
  },
  {
    path: "/practice",
    element: (
      <Protected>
        <Practice />
      </Protected>
    ),
  },
  {
    path: "/practice/test",
    element: (
      <Protected>
        <PracticeTest />
      </Protected>
    ),
  },
  {
    path: "/mock-start",
    element: (
      <Protected>
        <MockStart />
      </Protected>
    ),
  },
  {
    path: "/mock-interview/:sessionId",
    element: (
      <Protected>
        <MockSession />
      </Protected>
    ),
  },
  {
    path: "/mock-progress",
    element: (
      <Protected>
        <MockProgress />
      </Protected>
    ),
  },
  {
    path: "/workspace",
    element: (
      <Protected>
        <Home />
      </Protected>
    ),
  },
  {
    path: "/skill-assessment",
    element: (
      <Protected>
        <SkillAssessment />
      </Protected>
    ),
  },
  {
    path: "/my-plan",
    element: (
      <Protected>
        <MyPlan />
      </Protected>
    ),
  },
  {
    path: "/readiness",
    element: (
      <Protected>
        <Readiness />
      </Protected>
    ),
  },
  {
    path: "/interview/:interviewId",
    element: (
      <Protected>
        <Interview />
      </Protected>
    ),
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);

export default router;
