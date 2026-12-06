import { Route, Routes } from 'react-router-dom'
import AppLayout from '../layouts/AppLayout'
import PublicLayout from '../layouts/PublicLayout'
import Bookmarks from '../pages/Bookmarks'
import DailyPreparation from '../pages/DailyPreparation'
import Dashboard from '../pages/Dashboard'
import ForgotPassword from '../pages/ForgotPassword'
import InterviewDetails from '../pages/InterviewDetails'
import InterviewEdit from '../pages/InterviewEdit'
import InterviewList from '../pages/InterviewList'
import InterviewNew from '../pages/InterviewNew'
import Landing from '../pages/Landing'
import Library from '../pages/Library'
import Login from '../pages/Login'
import NotFound from '../pages/NotFound'
import Notifications from '../pages/Notifications'
import Profile from '../pages/Profile'
import Progress from '../pages/Progress'
import QuestionDetails from '../pages/QuestionDetails'
import Register from '../pages/Register'
import Resume from '../pages/Resume'
import ResetPassword from '../pages/ResetPassword'
import Settings from '../pages/Settings'
import StudyPlanDetails from '../pages/StudyPlanDetails'
import StudyPlanGenerator from '../pages/StudyPlanGenerator'
import StudyPlans from '../pages/StudyPlans'
import TopicDetails from '../pages/TopicDetails'
import Unauthorized from '../pages/Unauthorized'
import ProtectedRoute from './ProtectedRoute'

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/interviews" element={<InterviewList />} />
          <Route path="/interviews/new" element={<InterviewNew />} />
          <Route path="/interviews/:id" element={<InterviewDetails />} />
          <Route path="/interviews/:id/edit" element={<InterviewEdit />} />
          <Route path="/study-plans" element={<StudyPlans />} />
          <Route path="/study-plans/new" element={<StudyPlanGenerator />} />
          <Route path="/study-plans/:id" element={<StudyPlanDetails />} />
          <Route path="/daily" element={<DailyPreparation />} />
          <Route path="/library" element={<Library />} />
          <Route path="/library/topics/:id" element={<TopicDetails />} />
          <Route path="/library/questions/:id" element={<QuestionDetails />} />
          <Route path="/bookmarks" element={<Bookmarks />} />
          <Route path="/resume" element={<Resume />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
