import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => {
    const token = localStorage.getItem('sp_token');
    const role  = localStorage.getItem('sp_role');
    let customer = null;
    try {
      customer = JSON.parse(localStorage.getItem('sp_customer') || 'null');
    } catch {
      // A stale/corrupt browser value should behave like a signed-out session.
      localStorage.removeItem('sp_customer');
    }
    return token ? { token, role, customer } : null;
  });

  const login = (token, customer) => {
    localStorage.setItem('sp_token', token);
    localStorage.setItem('sp_role', customer.role);
    localStorage.setItem('sp_customer', JSON.stringify(customer));
    setAuth({ token, role: customer.role, customer });
  };

  const logout = () => {
    localStorage.removeItem('sp_token');
    localStorage.removeItem('sp_role');
    localStorage.removeItem('sp_customer');
    setAuth(null);
  };

  const updateCustomer = (customer) => {
    const updated = { ...auth, role: customer.role, customer };
    localStorage.setItem('sp_role', customer.role);
    localStorage.setItem('sp_customer', JSON.stringify(customer));
    setAuth(updated);
  };

  return (
    <AuthContext.Provider value={{ customer: auth?.customer, token: auth?.token, role: auth?.role, login, logout, updateCustomer }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
