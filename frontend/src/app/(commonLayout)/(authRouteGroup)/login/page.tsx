import { LoadingScreen } from "@/components/shared/LoadingScreen";
import LoginForm from "@/components/modules/Auth/LoginForm";
import { Suspense } from "react";

interface LoginParams {
  searchParams: Promise<{ redirect?: string }>;
}

const LoginPageContent = async ({ searchParams }: LoginParams) => {
  const params = await searchParams;
  const redirectPath = params.redirect;
  return (
    <LoginForm redirectPath={redirectPath}/>
  )
}

const LoginPage = ({ searchParams }: LoginParams) => (
  <Suspense fallback={<LoadingScreen label="Loading login" fullScreen={false} />}>
    <LoginPageContent searchParams={searchParams} />
  </Suspense>
)

export default LoginPage;
