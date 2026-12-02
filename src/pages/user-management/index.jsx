import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import StatsCard from "../../components/statsCard";
import DataTable from "../../components/data-table";
import { Coins, Search, ShieldCheck, UserPlus, Users, X } from "lucide-react";
import { Link } from "react-router-dom";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [userTotals, setUserTotals] = useState({ totalUsers: 0, newToday: 0, verifiedUsers: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const loadUsers = async () => {
      try {
        const { data } = await axios.get("/auth/admin/users");
        if (active) {
          setUsers(data?.users || []);
          setUserTotals({
            totalUsers: Number(data?.totalUsers ?? data?.users?.length ?? 0),
            newToday: Number(data?.newToday ?? 0),
            verifiedUsers: Number(data?.verifiedUsers ?? 0),
          });
        }
      } catch (requestError) {
        if (active) setError(requestError?.response?.data?.message || "Unable to load registered users.");
      } finally {
        if (active) setLoading(false);
      }
    };
    loadUsers();
    return () => { active = false; };
  }, []);

  const stats = useMemo(() => {
    const coins = users.reduce((total, user) => total + Number(user.household_coins_count ?? user.coins_count ?? 0), 0);
    return [
      { title: "Total Users", value: userTotals.totalUsers.toLocaleString(), icon: <Users className="w-6 h-6 text-purple-600" />, change: "Accounts and child profiles", gradient: "from-purple-500 to-blue-500" },
      { title: "New Today", value: userTotals.newToday.toLocaleString(), icon: <UserPlus className="w-6 h-6 text-purple-500" />, change: "Today's registrations", gradient: "from-purple-400 to-pink-400" },
      { title: "Verified Users", value: userTotals.verifiedUsers.toLocaleString(), icon: <ShieldCheck className="w-6 h-6 text-green-600" />, change: `${userTotals.totalUsers ? Math.round((userTotals.verifiedUsers / userTotals.totalUsers) * 100) : 0}% of users`, gradient: "from-green-500 to-emerald-400" },
      { title: "Player Coins", value: coins.toLocaleString(), icon: <Coins className="w-6 h-6 text-yellow-500" />, change: "Current total balance", gradient: "from-yellow-500 to-orange-400" },
    ];
  }, [users, userTotals]);

  const filteredUsers = useMemo(() => {
    const query = searchTerm.trim().toLocaleLowerCase();
    if (!query) return users;
    return users.filter((user) =>
      [user.name, user.username, user.email]
        .some((value) => String(value || "").toLocaleLowerCase().includes(query))
    );
  }, [searchTerm, users]);

  const columns = [
    {
      key: "name", label: "User", render: (value, row) => (
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 font-bold text-purple-700">{(value || row.username || "U").slice(0, 1).toUpperCase()}</span>
          <div><p className="font-medium text-gray-900">{value}</p><p className="text-xs text-gray-400">@{row.username}</p></div>
        </div>
      ),
    },
    { key: "email", label: "Email address" },
    { key: "age", label: "Age" },
    { key: "is_active", label: "Access", render: (value) => (
      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${value ? "bg-green-100 text-green-700" : "bg-red-50 text-red-600"}`}>{value ? "Active" : "Suspended"}</span>
    ) },
    { key: "child_count", label: "Children", render: (value) => Number(value || 0).toLocaleString() },
    { key: "coins_count", label: "Coins", render: (value) => Number(value || 0).toLocaleString() },
    { key: "total_xp", label: "XP", render: (value) => Number(value || 0).toLocaleString() },
    { key: "attempts", label: "Attempts", render: (value, row) => Number(value ?? row.attempts_count ?? row.performance?.attempts ?? 0).toLocaleString() },
    {
      key: "is_verified", label: "Verification", render: (value) => (
        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${value ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>{value ? "Verified" : "Pending"}</span>
      ),
    },
    { key: "created_at", label: "Date Joined", render: (value) => value ? new Date(value).toLocaleDateString() : "—" },
    {
      key: "actions", label: "Actions", render: (_value, row) => (
        <Link to={`/user-management/manage-user?id=${row.id}`}><button className="text-sm font-bold text-purple-600 hover:underline">Manage User</button></Link>
      ),
    },
  ];

  return (
    <div className="w-full space-y-4 px-3 pb-8 sm:px-5 lg:px-6">
      <StatsCard data={stats} loading={loading} />
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {loading ? (
        <div className="rounded-xl bg-white p-12 text-center text-gray-500">Loading registered users...</div>
      ) : (
        <div>
          <div className="flex flex-col gap-3 border-b border-gray-100 bg-white px-5 pt-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <h2 className="text-2xl font-bold text-gray-900">Registered Users</h2>
            <div className="relative w-full sm:max-w-sm">
              <Search aria-hidden="true" size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search name, username, or email"
                aria-label="Search registered users by name, username, or email"
                className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-10 text-sm text-gray-900 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear user search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                ><X size={17} /></button>
              )}
            </div>
          </div>
          <DataTable
            key={searchTerm}
            data={filteredUsers}
            columns={columns}
            itemsPerPage={8}
            emptyMessage={searchTerm ? `No users match “${searchTerm.trim()}”.` : "No registered users found."}
          />
        </div>
      )}
    </div>
  );
};

export default UserManagement;
