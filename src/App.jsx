import React from "react";
import "./app.scss";
import { AuthProvider } from "./contexts/AuthContext";
import { PlantProvider } from "./contexts/PlantContext";
import { RequestProvider } from "./contexts/RequestContext";
import Navbar from "./components/navbar/Navbar";
import Footer from "./components/footer/Footer";
import Home from "./pages/home/Home";
import MyPlants from "./pages/myPlants/MyPlants";
import PlantDetails from "./pages/plantDetails/PlantDetails";
import MyRequests from "./pages/myRequests/MyRequests";
import AddRequest from "./pages/addRequest/AddRequest";
import AddPlant from "./pages/addPlant/AddPlant";
import Messages from "./pages/messages/Messages";
import Message from "./pages/message/Message";
import MyBookings from "./pages/myBookings/MyBookings";
import BookingRequests from "./pages/bookingRequests/BookingRequests";
import MyProfile from "./pages/myProfile/MyProfile";
import Plants from "./pages/plants/Plants";
import PlantSitterListing from "./pages/plantSitterListing/PlantSitterListing";
import Login from "./pages/login/Login";
import Signup from "./pages/signup/Signup";
import ProtectedRoute from "./components/ProtectedRoute";
import Profile from "./pages/profile/profile";
import EditProfile from "./pages/editProfile/EditProfile";
import About from "./components/about/about";
import { NotificationProvider } from './contexts/NotificationContext';


import {
  createBrowserRouter,
  RouterProvider,
  Outlet,
} from "react-router-dom";
import { UserProvider } from "./contexts/UserContext";
import { BookingProvider } from "./contexts/BookingContext";
import { ReviewProvider } from "./contexts/ReviewContext";

function App() {
  const Layout = () => {
    return (
      <div className="app">
        <Navbar />
        <Outlet />
        <Footer />
      </div>
    );
  };

  const router = createBrowserRouter([
    {
      path: "/",
      element: <Layout />,
      children: [
        { path: "/", element: <Home /> },
        { path: "/login", element: <Login /> },
        { path: "/signup", element: <Signup /> },
        { path: "/plants", element: <Plants /> },
        { path: "/plantSitterListing", element: <PlantSitterListing /> },
        { path: "/plantDetails/:id", element: <PlantDetails /> },
        { path: "/profile/:id", element: <Profile /> },

        {
          path: "/myPlants",
          element: (
            <ProtectedRoute>
              <MyPlants />
            </ProtectedRoute>
          ),
        },
        {
          path: "/myRequests",
          element: (
            <ProtectedRoute>
              <MyRequests />
            </ProtectedRoute>
          ),
        },
        {
          path: "/addRequest",
          element: (
            <ProtectedRoute>
              <AddRequest />
            </ProtectedRoute>
          ),
        },
        {
          path: "/addPlant",
          element: (
            <ProtectedRoute>
              <AddPlant />
            </ProtectedRoute>
          ),
        },
        {
          path: "/messages",
          element: (
            <ProtectedRoute>
              <Messages />
            </ProtectedRoute>
          ),
        },
        {
          path: "/message/:id",
          element: (
            <ProtectedRoute>
              <Message />
            </ProtectedRoute>
          ),
        },
        {
          path: "/myBookings",
          element: (
            <ProtectedRoute>
              <MyBookings />
            </ProtectedRoute>
          ),
        },
        {
          path: "/bookingRequests",
          element: (
            <ProtectedRoute>
              <BookingRequests />
            </ProtectedRoute>
          ),
        },
        {
          path: "/myProfile",
          element: (
            <ProtectedRoute>
              <MyProfile />
            </ProtectedRoute>
          ),
        },
        {
          path: "/about",
          element: <About />,
        },
        {
          path: "/editProfile",
          element: (
            <ProtectedRoute>
              <EditProfile />
            </ProtectedRoute>
          ),
        }
      ],
    },
  ]);

  return (
  <AuthProvider>
    <NotificationProvider>
      <UserProvider>
        <PlantProvider>
          <RequestProvider>
            <BookingProvider>
              <ReviewProvider>
              <RouterProvider router={router} />
              </ReviewProvider>
            </BookingProvider>
          </RequestProvider>
        </PlantProvider>
      </UserProvider>
    </NotificationProvider>
  </AuthProvider>
  );
}

export default App;
