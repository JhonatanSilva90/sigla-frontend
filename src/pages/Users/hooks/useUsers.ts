import { useState, useMemo, useEffect } from "react";
import {
  deleteUser,
  getUserApiError,
  listUsers,
} from "../api";
import type { UserDTO } from "../types";

const ROWS_PER_PAGE = 10;

export function useUsers() {
  const [nomeFilter, setNomeFilter] = useState("");
  const [cpfFilter, setCpfFilter] = useState("");
  const [emailFilter, setEmailFilter] = useState("");

  const [page, setPage] = useState(1);

  const [allUsers, setAllUsers] = useState<UserDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    listUsers()
      .then((users) => {
        if (mounted) setAllUsers(users);
      })
      .catch((cause: unknown) => {
        if (mounted) setError(getUserApiError(cause));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filteredUsers = useMemo(() => {
    return allUsers.filter(
      (u) =>
        u.nome.toLowerCase().includes(nomeFilter.toLowerCase()) &&
        u.cpf.toLowerCase().includes(cpfFilter.toLowerCase()) &&
        u.email.toLowerCase().includes(emailFilter.toLowerCase()),
    );
  }, [allUsers, nomeFilter, cpfFilter, emailFilter]);

  const totalPages = Math.ceil(filteredUsers.length / ROWS_PER_PAGE);

  const paginatedUsers: UserDTO[] = filteredUsers.slice(
    (page - 1) * ROWS_PER_PAGE,
    page * ROWS_PER_PAGE,
  );

  async function removeUser(id: string): Promise<boolean> {
    setError(null);
    try {
      await deleteUser(id);
      setAllUsers((previous) => previous.filter((item) => item.id !== id));
      return true;
    } catch (cause: unknown) {
      setError(getUserApiError(cause));
      return false;
    }
  }

  return {
    // dados
    users: paginatedUsers,
    totalPages,
    page,
    loading,
    error,
    removeUser,

    // filtros
    nomeFilter,
    cpfFilter,
    emailFilter,

    // handlers
    setNomeFilter,
    setCpfFilter,
    setEmailFilter,
    setPage,
  };
}
