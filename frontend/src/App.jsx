import React from 'react'
import { RouterProvider } from 'react-router'
import router from './app.routes'
import { AuthProvider } from './features/auth/AuthContext'
import { InterviewProvider } from './features/auth/interview/InterviewContext'
import { ThemeProvider } from './ThemeContext'

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <InterviewProvider>
          <RouterProvider router={router}/>
        </InterviewProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
