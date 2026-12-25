import { Route } from 'react-router-dom';
import { lazy } from 'react';
import ProtectedRoute from '../components/ProtectedRoute';

const AdminOverview = lazy(() => import('../pages/admin/views/AdminOverview'));
const AdminSiteSettings = lazy(() => import('../pages/admin/views/AdminSiteSettings'));
const AdminAboutUs = lazy(() => import('../pages/admin/views/AdminAboutUs'));
const AdminHomepageAbout = lazy(() => import('../pages/admin/views/AdminHomepageAbout'));
const AdminLegalPages = lazy(() => import('../pages/admin/views/AdminLegalPages'));
const AdminBanners = lazy(() => import('../pages/admin/views/AdminBanners'));
const AdminCategories = lazy(() => import('../pages/admin/views/AdminCategories'));
const AdminProducts = lazy(() => import('../pages/admin/views/AdminProducts'));
const AdminOffers = lazy(() => import('../pages/admin/views/AdminOffers'));
const AdminOffersManager = lazy(() => import('../pages/admin/views/AdminOffersManager'));
const AdminFaqs = lazy(() => import('../pages/admin/views/AdminFaqs'));
const AdminTestimonials = lazy(() => import('../pages/admin/views/AdminTestimonials'));
const AdminAnnouncements = lazy(() => import('../pages/admin/views/AdminAnnouncements'));
const AdminMessages = lazy(() => import('../pages/admin/views/AdminMessages'));
const AdminManagers = lazy(() => import('../pages/admin/views/AdminManagers'));
const AdminProfile = lazy(() => import('../pages/admin/views/AdminProfile'));

export const dashboardChildRoutes = (
  <>
    <Route index element={<AdminOverview />} />
    <Route path="site-settings" element={<ProtectedRoute adminOnly><AdminSiteSettings /></ProtectedRoute>} />
    <Route path="about-us" element={<ProtectedRoute adminOnly><AdminAboutUs /></ProtectedRoute>} />
    <Route path="homepage-about" element={<AdminHomepageAbout />} />
    <Route path="legal-pages" element={<ProtectedRoute adminOnly><AdminLegalPages /></ProtectedRoute>} />
    <Route path="banners" element={<AdminBanners />} />
    <Route path="categories" element={<ProtectedRoute adminOnly><AdminCategories /></ProtectedRoute>} />
    <Route path="products" element={<AdminProducts />} />
    <Route path="offers" element={<AdminOffers />} />
    <Route path="offers-manager" element={<AdminOffersManager />} />
    <Route path="faqs" element={<AdminFaqs />} />
    <Route path="testimonials" element={<AdminTestimonials />} />
    <Route path="announcements" element={<AdminAnnouncements />} />
    <Route path="messages" element={<AdminMessages />} />
    <Route
      path="managers"
      element={
        <ProtectedRoute adminOnly>
          <AdminManagers />
        </ProtectedRoute>
      }
    />
    <Route path="profile" element={<AdminProfile />} />
  </>
);
