import { lazy, Suspense, useContext, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Context } from '../context/Context.jsx'
import ErrorBoundary from '../ui/ErrorBoundary.jsx'

const MainPortfolioPage = lazy(() => import('../ui/portfolio/pages/MainPage'))
const AdminLoginPage = lazy(() => import('../ui/admin/LoginPage'))
const AdminMainPage = lazy(() => import('../ui/admin/pages/MainPage'))
const NotFoundPage = lazy(() => import('../ui/portfolio/pages/NotFoundPage'))
import Loader from '../ui/Loader.jsx'

const ScrollToTop = () => {
    const { pathname, hash } = useLocation()

    useEffect(() => {
        if (hash) {
            const target = document.querySelector(hash)
            if (target) {
                target.scrollIntoView({ behavior: 'auto', block: 'start' })
                return
            }
        }
        window.scrollTo(0, 0)
    }, [pathname, hash])

    return null
}

const AdminProtectedRoute = ({ children }) => {
    const { user } = useContext(Context)

    if (!user) {
        return <Navigate to="/admin/login" replace />;
    }
    if (user.email !== import.meta.env.VITE_ADMIN_EMAIL) {
        return <Navigate to="/admin/login" replace />;
    }

    return children
}

const storedIsDark = () => {
    try {
        return localStorage.getItem('theme') !== 'light'
    } catch {
        return true
    }
}

const Routing = () => {
    return (
        <ErrorBoundary>
            <ScrollToTop />
            <Suspense fallback={<Loader isDark={storedIsDark()} />}>
                <Routes>
                    <Route path="/" element={<MainPortfolioPage />} />
                    <Route path="/admin/login" element={<AdminLoginPage />} />
                    <Route path="/admin" element={<AdminProtectedRoute><AdminMainPage /></AdminProtectedRoute>} />
                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </Suspense>
        </ErrorBoundary>
    )
}
export default Routing
