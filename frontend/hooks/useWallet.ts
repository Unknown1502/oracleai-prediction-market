import { useState, useEffect } from 'react'
import { ethers } from 'ethers'

declare global {
  interface Window {
    ethereum?: any
  }
}

export interface WalletState {
  address: string | null
  balance: string | null
  chainId: number | null
  connected: boolean
}

export const useWallet = () => {
  const [wallet, setWallet] = useState<WalletState>({
    address: null,
    balance: null,
    chainId: null,
    connected: false,
  })
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const connectWallet = async () => {
    if (typeof window === 'undefined') return
    
    if (typeof window.ethereum === 'undefined') {
      alert('Please install MetaMask or another Web3 wallet!')
      return
    }

    try {
      setLoading(true)
      const provider = new ethers.BrowserProvider(window.ethereum)
      const accounts = await provider.send('eth_requestAccounts', [])
      
      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts found')
      }
      
      const address = accounts[0]
      let balance = '0'
      let chainId = 1
      
      // Try to get balance, but don't fail if RPC endpoint is having issues
      try {
        const balanceWei = await provider.getBalance(address)
        balance = ethers.formatEther(balanceWei)
      } catch (balanceError: any) {
        console.warn('Could not fetch balance:', balanceError.message)
        // Continue without balance - it's not critical for wallet connection
      }
      
      // Try to get network, but don't fail if RPC endpoint is having issues
      try {
        const network = await provider.getNetwork()
        chainId = Number(network.chainId)
      } catch (networkError: any) {
        console.warn('Could not fetch network:', networkError.message)
        // Continue without network info - it's not critical for wallet connection
      }

      const walletData = {
        address,
        balance,
        chainId,
        connected: true,
      }

      setWallet(walletData)
      
      // Persist wallet connection to localStorage
      localStorage.setItem('walletConnected', 'true')
      localStorage.setItem('walletAddress', address)
      
      console.log('Wallet connected successfully:', address)
    } catch (error: any) {
      console.error('Error connecting wallet:', error)
      
      // Provide user-friendly error messages
      let errorMessage = 'Unknown error'
      if (error.code === 4001) {
        errorMessage = 'Connection request rejected'
      } else if (error.message?.includes('RPC')) {
        errorMessage = 'RPC endpoint error. Wallet connected but some data unavailable.'
      } else if (error.message) {
        errorMessage = error.message
      }
      
      alert(`Failed to connect wallet: ${errorMessage}`)
    } finally {
      setLoading(false)
    }
  }

  const disconnectWallet = () => {
    setWallet({
      address: null,
      balance: null,
      chainId: null,
      connected: false,
    })
    // Clear localStorage
    localStorage.removeItem('walletConnected')
    localStorage.removeItem('walletAddress')
  }

  // Auto-reconnect wallet on mount if previously connected
  useEffect(() => {
    if (typeof window === 'undefined' || !mounted) return
    
    const wasConnected = localStorage.getItem('walletConnected') === 'true'
    const savedAddress = localStorage.getItem('walletAddress')
    
    if (wasConnected && savedAddress && typeof window.ethereum !== 'undefined') {
      // Silently reconnect
      connectWallet()
    }
  }, [mounted])

  useEffect(() => {
    if (typeof window === 'undefined' || !mounted) return
    
    if (typeof window.ethereum !== 'undefined') {
      const handleAccountsChanged = (accounts: string[]) => {
        if (accounts.length === 0) {
          disconnectWallet()
        } else {
          connectWallet()
        }
      }

      const handleChainChanged = () => {
        window.location.reload()
      }

      window.ethereum.on('accountsChanged', handleAccountsChanged)
      window.ethereum.on('chainChanged', handleChainChanged)

      // Cleanup
      return () => {
        if (window.ethereum.removeListener) {
          window.ethereum.removeListener('accountsChanged', handleAccountsChanged)
          window.ethereum.removeListener('chainChanged', handleChainChanged)
        }
      }
    }
  }, [mounted])

  return {
    ...wallet,
    connectWallet,
    disconnectWallet,
    loading,
    mounted,
  }
}
