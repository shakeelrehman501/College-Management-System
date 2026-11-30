import SpinnerS from "@/components/SpinnerS";
import {
  emptyRegistrationForm,
  registrationFormFields,
} from "@/constants/formFields";
import { getDashboardByRole } from "@/constants/roleRoutes";
import { selectRequest } from "@/redux/auth/authSelectors";
import { registerUser } from "@/redux/auth/authThunks";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { status } = useSelector(selectRequest("register"));

  const loading = status === "loading";

  const [formData, setFormData] = useState(emptyRegistrationForm);
  const inputChangeHandler = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    const data = await dispatch(registerUser(formData));

    if (registerUser.fulfilled.match(data)) {
      setFormData(emptyRegistrationForm);
      toast.success(data.payload?.message || "Account created successfully.");
      navigate(getDashboardByRole(data.payload?.data?.role), { replace: true });
    } else {
      toast.error(data.payload?.message || "Registration failed.");
    }
  };

  return (
    <>
      <div className="flex items-center justify-center min-h-screen px-6 sm:px-0 bg-linear-to-br from-blue-200 to-purple-400">
        <div className="bg-slate-900 p-10 rounded-lg shadow-lg w-full sm:w-96 text-indigo-300 text-sm">
          <h2 className="text-3xl font-semibold text-white text-center mb-3">
            Create Account
          </h2>

          <p className="text-center text-sm mb-6">
            Create your student account
          </p>

          <form type="submit" onSubmit={submitHandler}>
            {/* NAME */}
            {registrationFormFields.map(({ name, type, placeholderText }) => (
              <div
                key={name}
                className="mb-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C] text-white"
              >
                <input
                  type={type}
                  name={name}
                  value={formData[name]}
                  onChange={inputChangeHandler}
                  placeholder={placeholderText}
                  disabled={loading}
                  className={`bg-transparent outline-none w-full ${loading ? "cursor-not-allowed" : ""}`}
                  required
                />
              </div>
            ))}

            {/* REGISTER BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-indigo-600 py-2.5 font-medium text-white enabled:hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-indigo-900"
            >
              {loading && <SpinnerS />}
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="text-gray-400 text-center text-xs mt-4">
            Already have an account?
            <a
              href="/student"
              className="text-blue-400 cursor-pointer underline ml-1"
            >
              Login here
            </a>
          </p>
        </div>
      </div>
    </>
  );
};

export default Register;
