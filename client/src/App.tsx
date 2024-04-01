import { lazy, Suspense, useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import { Box, Flex } from "@chakra-ui/react";

import useAuthStore from "~shared/store/AuthStore";

import { useAuth } from "~auth";
import CreateEvent from "~pages/event/CreateEvent";
import EventDetails from "~pages/event/EventDetails";
import ResaleDetails from "~pages/resale/ResaleDetails";

const Loader = lazy(() => import("~components/loader/Loader"));
const NotFound = lazy(() => import("~pages/notfound/NotFound"));
const Navbar = lazy(() => import("~components/navbar/Navbar"));
const Footer = lazy(() => import("~components/footer/Footer"));

const PublicRoute = lazy(() => import("~shared/routes/PublicRoute"));
const PrivateRoute = lazy(() => import("~shared/routes/PrivateRoute"));

// Public Page
const LandingPage = lazy(() => import("~pages/landing/Landing"));
const LoginPage = lazy(() => import("~pages/auth/Login"));
const PaymentPage = lazy(() => import("~pages/payment/Payment"));

// Private Page
const HomePage = lazy(() => import("~pages/home/Home"));
const EventPage = lazy(() => import("~pages/event/Event"));
const ResalePage = lazy(() => import("~pages/resale/Resale"));

const App = () => {
  const { isAuthenticated } = useAuth();
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === "auth-storage" && !event.newValue) {
        useAuthStore.setState({
          isAuthenticated: true,
          user: {
            username: "testuser",
            role: "User",
            email: "testuser@gmail.com"
          },
        });
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  return (
    <Flex direction="column" minH="100vh" bg={"white"}>
      <Suspense fallback={<Loader />}>
        <Navbar />
        <Box flex="1" bg="white" >
          <Suspense fallback={<Loader />}>
            <Routes>
              <Route
                path="/"
                element={
                  <PublicRoute
                    strict={true}
                    isAuthenticated={isAuthenticated}
                  />
                }
              >
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/home" element={<HomePage />} />
                <Route path="/events" element={<EventPage />} />
                <Route path="/events/:eventId" element={<EventDetails />} />
                <Route path="/resale/:eventId" element={<ResaleDetails />} />
                <Route path="/resale" element={<ResalePage />} />
                <Route path="/createEvent" element={<CreateEvent />} />
                <Route path="/payment" element={<PaymentPage />} />
              </Route>
              <Route
                element={<PrivateRoute isAuthenticated={isAuthenticated} />}
              >
                {/* TODO: Remove the following from public routes and uncomment. */}
                {/*<Route path="/home" element={<HomePage />} />*/}
                {/*<Route path="/events" element={<EventPage />} />*/}
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </Box>
        <Footer />
      </Suspense>
    </Flex>
  );
};

export default App;
