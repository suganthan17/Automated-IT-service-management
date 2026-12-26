
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";

import {
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
    LoaderCircle
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import notify from "../../utils/notify";

import InfrastructureIllustration from
    "../../components/InfrastructureIllustration";

const Login = () => {

    const navigate = useNavigate();

    const { login, googleLogin } = useAuth();

    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    // Role-based redirection

    const redirectUser = (role) => {

        const dashboards = {
            employee: "/employee",
            technician: "/technician",
            admin: "/admin"
        };

        navigate(dashboards[role] || "/login", {
            replace: true
        });

    };

    // Handle input changes

    const handleChange = (e) => {

        setForm((previous) => ({
            ...previous,
            [e.target.name]: e.target.value
        }));

    };

    // Email and password authentication

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (loading) return;

        try {

            setLoading(true);

            const user = await login({
                email: form.email.trim(),
                password: form.password
            });

            notify.success(
                "Login successful",
                `Welcome back, ${user.name || "User"}!`
            );

            redirectUser(user.role);

        } catch (error) {

            notify.error(
                "Login failed",
                error.response?.data?.message ||
                "Unable to sign in. Please try again."
            );

        } finally {

            setLoading(false);

        }

    };

    // Google authentication

    const handleGoogleSuccess = async (response) => {

        if (loading) return;

        if (!response.credential) {

            notify.error(
                "Google login failed",
                "Unable to verify your Google account."
            );

            return;

        }

        try {

            setLoading(true);

            const user = await googleLogin(
                response.credential
            );

            notify.success(
                "Login successful",
                `Welcome back, ${user.name || "User"}!`
            );

            redirectUser(user.role);

        } catch (error) {

            notify.error(
                "Google login failed",
                error.response?.data?.message ||
                "Unable to sign in with Google. Please try again."
            );

        } finally {

            setLoading(false);

        }

    };

    // Google authentication error

    const handleGoogleError = () => {

        notify.error(
            "Google login failed",
            "Google authentication could not be completed."
        );

    };

    // Common input styles

    const inputStyle = `
        h-12 w-full rounded-lg
        border border-zinc-300
        bg-white pl-12
        text-sm text-zinc-900
        outline-none transition
        placeholder:text-zinc-400
        focus:border-indigo-600
        focus:ring-2 focus:ring-indigo-100
        disabled:bg-zinc-50
    `;

    return (

        <main className="min-h-screen bg-white
            p-4 sm:p-6">

            <div className="mx-auto grid
                min-h-[calc(100dvh-32px)]
                max-w-[1600px]
                sm:min-h-[calc(100dvh-48px)]
                lg:grid-cols-2">

                {/* LEFT SECTION */}

                <section className="relative hidden
                    flex-col items-center justify-center
                    overflow-hidden rounded-3xl
                    bg-[#F5F5FC]
                    px-10 py-12 lg:flex xl:px-16">

                    {/* Decorative background */}

                    <div className="pointer-events-none
                        absolute left-1/2 top-[43%]
                        h-[420px] w-[420px]
                        -translate-x-1/2 -translate-y-1/2
                        rounded-full border
                        border-indigo-100"
                    />

                    <div className="pointer-events-none
                        absolute left-1/2 top-[43%]
                        h-[340px] w-[340px]
                        -translate-x-1/2 -translate-y-1/2
                        rounded-full bg-indigo-100/40"
                    />

                    {/* Infrastructure illustration */}

                    <div className="relative z-10
                        flex w-full max-w-[560px]
                        items-center justify-center">

                        <InfrastructureIllustration />

                    </div>

                    {/* Project title */}

                    <div className="relative z-10
                        mt-8 max-w-[520px] text-center">

                        <h1 className="text-2xl font-semibold
                            leading-snug tracking-tight
                            text-indigo-950 xl:text-3xl">

                            Automated IT Service Management
                            and Intelligent Helpdesk Platform

                        </h1>

                        <div className="mx-auto mt-6
                            h-1 w-12 rounded-full
                            bg-indigo-700"
                        />

                    </div>

                </section>

                {/* RIGHT SECTION */}

                <section className="flex
                    items-center justify-center
                    px-5 py-12 sm:px-12 lg:px-16">

                    <div className="w-full max-w-[400px]">

                        {/* Mobile project title */}

                        <div className="mb-12
                            text-center lg:hidden">

                            <h1 className="text-xl
                                font-semibold leading-snug
                                tracking-tight text-indigo-950">

                                Automated IT Service Management
                                and Intelligent Helpdesk Platform

                            </h1>

                            <div className="mx-auto mt-4
                                h-1 w-10 rounded-full
                                bg-indigo-700"
                            />

                        </div>

                        {/* Login heading */}

                        <div className="mb-9">

                            <h2 className="text-3xl
                                font-semibold tracking-tight
                                text-zinc-900 sm:text-[34px]">

                                Welcome back

                            </h2>

                            <p className="mt-2
                                text-sm text-zinc-500">

                                Sign in to your workspace.

                            </p>

                        </div>

                        {/* LOGIN FORM */}

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-5"
                        >

                            {/* Email address */}

                            <div>

                                <label
                                    htmlFor="email"
                                    className="mb-2 block
                                        text-sm font-medium
                                        text-zinc-700"
                                >

                                    Email address

                                </label>

                                <div className="relative">

                                    <Mail
                                        size={18}
                                        strokeWidth={1.8}
                                        className="pointer-events-none
                                            absolute left-4 top-1/2
                                            -translate-y-1/2
                                            text-zinc-400"
                                    />

                                    <input
                                        id="email"
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        placeholder="Enter your email"
                                        autoComplete="email"
                                        disabled={loading}
                                        required
                                        className={`${inputStyle} pr-4`}
                                    />

                                </div>

                            </div>

                            {/* Password */}

                            <div>

                                <label
                                    htmlFor="password"
                                    className="mb-2 block
                                        text-sm font-medium
                                        text-zinc-700"
                                >

                                    Password

                                </label>

                                <div className="relative">

                                    <LockKeyhole
                                        size={18}
                                        strokeWidth={1.8}
                                        className="pointer-events-none
                                            absolute left-4 top-1/2
                                            -translate-y-1/2
                                            text-zinc-400"
                                    />

                                    <input
                                        id="password"
                                        type={
                                            showPassword
                                                ? "text"
                                                : "password"
                                        }
                                        name="password"
                                        value={form.password}
                                        onChange={handleChange}
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
                                        disabled={loading}
                                        required
                                        className={`${inputStyle} pr-12`}
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword(
                                                (previous) => !previous
                                            )
                                        }
                                        aria-label={
                                            showPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                        className="absolute
                                            inset-y-0 right-0
                                            flex items-center
                                            px-4 text-zinc-400
                                            transition-colors
                                            hover:text-zinc-700"
                                    >

                                        {showPassword
                                            ? <EyeOff size={18} />
                                            : <Eye size={18} />}

                                    </button>

                                </div>

                            </div>

                            {/* Sign in button */}

                            <button
                                type="submit"
                                disabled={loading}
                                className="mt-2 flex h-12
                                    w-full items-center
                                    justify-center gap-2
                                    rounded-lg bg-indigo-700
                                    text-sm font-semibold
                                    text-white
                                    transition-colors
                                    hover:bg-indigo-800
                                    active:bg-indigo-900
                                    focus-visible:outline-2
                                    focus-visible:outline-offset-2
                                    focus-visible:outline-indigo-700
                                    disabled:cursor-not-allowed
                                    disabled:opacity-60"
                            >

                                {loading ? (

                                    <>

                                        <LoaderCircle
                                            size={18}
                                            className="animate-spin"
                                        />

                                        Signing in...

                                    </>

                                ) : (

                                    <>

                                        Sign in

                                        <ArrowRight size={17} />

                                    </>

                                )}

                            </button>

                        </form>

                        {/* Divider */}

                        <div className="my-7 flex
                            items-center gap-4">

                            <div className="h-px flex-1
                                bg-zinc-200"
                            />

                            <span className="text-xs
                                font-medium text-zinc-400">

                                or continue with

                            </span>

                            <div className="h-px flex-1
                                bg-zinc-200"
                            />

                        </div>

                        {/* Google Sign-In */}

                        <div className={`flex justify-center
                            ${loading
                                ? "pointer-events-none opacity-60"
                                : ""}`}>

                            <GoogleLogin
                                onSuccess={handleGoogleSuccess}
                                onError={handleGoogleError}
                                theme="outline"
                                size="large"
                                shape="rectangular"
                                text="signin_with"
                                width="280"
                            />

                        </div>

                    </div>

                </section>

            </div>

        </main>

    );

};

export default Login;
