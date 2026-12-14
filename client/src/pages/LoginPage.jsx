import { useState } from "react";
import {Link,useLocation,useNavigate} from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const roleHome = {
    student:"/home",
    mentor:"/mentor",
    admin:"/admin",
};
function LoginPage(){
    const [email,setEmail]=useState("");
    const[password, setPassword] = useState("");
    const [error,setError]= useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const {login} = useAuth();
    const navigate= useNavigate();
    const location = useLocation();
    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setIsSubmitting(true);
        try{
            const user = await login({email,password });
            navigate(roleHome[user.role] || "/",{replace:true});
        } catch(error){
            setError(
                error.response?.data?.message || "Unable to log in. Please try again."
            );
        } finally{
            setIsSubmitting(false);
        }
    }
    return (
        <main>
            <h1>Login</h1>
            {location.state?.message && (
  <p role="status">{location.state.message}</p>
)}
            <form onSubmit={handleSubmit}>
                <label>Email 
                    <input type="email" value={email} onChange={(event)=> 
                        setEmail(event.target.value)} required />
                </label>
                 <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>

        {error && <p role="alert">{error}</p>}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Logging in..." : "Log in"}
        </button>
            </form>
            <p>New here? <Link to="/register">Create an account</Link>
                 </p>
        </main>
    );
}

export default LoginPage;
