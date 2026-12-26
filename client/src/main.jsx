
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { Toaster } from "sonner";

import App from "./App";
import { AuthProvider } from "./context/AuthContext";

import "./index.css";

createRoot(document.getElementById("root")).render(

    <StrictMode>

        <GoogleOAuthProvider
            clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}
        >

            <BrowserRouter>

                <AuthProvider>

                    <App />

                    <Toaster
                        position="top-center"
                        duration={3000}
                        visibleToasts={3}
                        offset={20}
                        mobileOffset={12}
                        gap={8}
                        style={{
                            "--width": "290px"
                        }}
                        toastOptions={{
                            unstyled: true,
                            style: {
                                width: "100%"
                            }
                        }}
                    />

                </AuthProvider>

            </BrowserRouter>

        </GoogleOAuthProvider>

    </StrictMode>

);
