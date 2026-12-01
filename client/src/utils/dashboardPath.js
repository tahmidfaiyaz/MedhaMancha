export default function dashboardPath(user) {
    if (user?.role === "student") return "/student/dashboard";
    if (user?.role === "admin") return "/admin/dashboard";
    if (user?.role === "educator") {
        return user.educatorProfile?.verificationStatus === "verified"
            ? "/educator/dashboard" : "/educator/pending";
    }
    return "/";
}
