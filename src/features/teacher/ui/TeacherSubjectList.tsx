const TeacherDetailsPage = () => {

    const teacher = ({ _id: "teacher-1", teacher: { name: "Ali Ahmed", email: "ali@example.com" }, classes: [{ class: { _id: "class-1", className: "BS Computer Science" }, subjects: [{ _id: "subject-1", subjectName: "Mathematics" }, { _id: "subject-2", subjectName: "Programming Fundamentals" }] }] }), loading = false;
    return (<div className="max-w-4xl mx-auto p-6">


            {loading && <p className="text-sm text-gray-500">Loading…</p>}

            {!loading && !teacher && (<p className="text-sm text-gray-500">Teacher not found.</p>)}

            {!loading && teacher && (<div className="bg-gray-50 rounded-xl shadow p-4 space-y-4">
                    <div className="flex items-center justify-center mb-4">
                        <h1 className="text-2xl font-bold text-blue-600">All Classes</h1>
                    </div>
                    <div className="p-4 rounded-2xl shadow-md bg-white border border-gray-200">

                        <div className="text-sm text-gray-700">
                            <ul className="space-y-3">
                                {teacher?.classes?.length > 0 ? (teacher.classes.map((cls) => (<li key={cls.class._id} className="p-3 rounded-lg bg-gray-50 border border-gray-100">
                                            <span className="font-medium text-gray-900 flex justify-between">
                                                Class: {cls.class.className || "_"}
                                                <button className="px-3 py-1.5 rounded-md bg-gray-100 hover:bg-gray-200">
                                                    View
                                                </button>
                                            </span>
                                            <ul className="list-disc list-inside ml-5 mt-1 text-gray-600 space-y-1">
                                                {cls?.subjects?.length > 0 ? (cls.subjects.map((subs) => (<li key={subs._id} className="pl-1">
                                                            {subs?.subjectName || "_"}
                                                        </li>))) : (<li className="italic text-gray-400">
                                                        No subjects assigned
                                                    </li>)}
                                            </ul>
                                        </li>))) : (<li className="italic text-gray-400">No subjects assigned</li>)}
                            </ul>
                        </div>
                    </div>

                </div>)}
        </div>);
};
export default TeacherDetailsPage;
