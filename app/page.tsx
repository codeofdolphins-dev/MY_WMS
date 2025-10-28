"use client";

import { useEffect, useState } from "react";
import Login from "@/components/login";
import Registration from "@/components/registration";
import { Card, CardBody } from "@heroui/card";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ForgotPassword from "@/components/forgot-password";

type ViewType = 'login' | 'register' | 'forgot-password';

export default function AuthPage() {
  const [currentView, setCurrentView] = useState<ViewType>('login');
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const user = localStorage.getItem('wms_user');
    if (user) {
      router.push('/dashboard')
    }
    setLoaded(true);
  }, [])

  return (
    <div className="min-h-screen flex">
      {/* Left Section - Image */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-100 to-blue-200 items-center justify-center p-8">
        <div className="max-w-md text-center">
          {/* Warehouse Management Image */}
          <div className="relative mb-8">
            <Image
              src="/images/welcome.jpeg"
              alt="Warehouse Management System"
              width={400}
              height={300}
              priority
              style={{
                width: '100%',
                height: 'auto',
              }}
              className="rounded-lg shadow-lg"
            />
          </div>

          <h2 className="text-2xl font-bold text-blue-800 mb-4">
            Warehouse Management System
          </h2>
          <p className="text-blue-600">
            Streamline your warehouse operations with our comprehensive management solution
          </p>
        </div>
      </div>

      {/* Right Section - Login/Registration/Forgot Password Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
        <Card className="w-full max-w-md">
          <CardBody className="p-8">
            {/* Logo */}
            <div className="text-center mb-8">
              <div className="flex items-center justify-center mb-4">
                <Image
                  src="/images/logo.jpeg"
                  alt="MYWMS Logo"
                  width={240}
                  height={240}
                  style={{
                    width: 'auto',
                    height: '120px',
                  }}
                  className="rounded-lg"
                />
              </div>
            </div>

            {/* Conditional rendering of components */}
            {currentView === 'login' && 
              <Login onForgotPassword={() => setCurrentView('forgot-password')} />
            }
            {currentView === 'register' && <Registration />}
            {currentView === 'forgot-password' && (
              <ForgotPassword onBackToLogin={() => setCurrentView('login')} />
            )}

            {/* Conditional links for switching between views */}
            {currentView === 'login' && (
              <div className="text-center mt-4">
                <span className="text-sm text-gray-600">
                  Don't have an account?{" "}
                  <Link
                    href="#"
                    className="text-red-500 font-medium hover:text-red-600 cursor-pointer"
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentView('register');
                    }}
                  >
                    Register
                  </Link>
                </span>
              </div>
            )}
            
            {currentView === 'register' && (
              <div className="text-center mt-4">
                <span className="text-sm text-gray-600">
                  Already have an account?{" "}
                  <Link
                    href="#"
                    className="text-blue-500 font-medium hover:text-blue-600 cursor-pointer"
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentView('login');
                    }}
                  >
                    Sign in
                  </Link>
                </span>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}