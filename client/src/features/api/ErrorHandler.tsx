import { AxiosError } from "axios";
import { UseToastOptions } from "@chakra-ui/react";

type ToastFunction = (options: UseToastOptions) => void;

export interface AxiosErrorData {
    error: string;
    message: string;
}

/**
 * Type guard for AxiosError
 * @param error - object to be checked
 * @returns boolean - true if error is an instance of AxiosError
 */
const isAxiosError = (error: unknown): error is AxiosError => {
    return (error as AxiosError).isAxiosError === true;
};

/**
 * Handles errors that are not Axios or Auth errors
 * @param error - unknown error object
 * @param toast - function to display a toast message
 */
const handleDefaultError = (error: unknown, toast: ToastFunction) => {
    let errorMessage = "An unexpected error occurred";
  
    if (error instanceof Error) {
      // If error is an instance of the Error class
      errorMessage = error.message;
    } else if (typeof error === "string") {
      // If error is a string
      errorMessage = error;
    } else if (typeof error === "object" && error !== null) {
      // If error is an object, try to extract a meaningful message
      // eslint-disable-next-line
      const errorObj = error as { [key: string]: any };
      errorMessage = errorObj.message || JSON.stringify(errorObj);
    }
  
    // Display the error message in a toast
    toast({
      title: "Error",
      description: errorMessage,
      status: "error",
      duration: 9000,
      isClosable: true,
    });
};

/**
 * Handles Axios errors specifically
 * @param error - AxiosError object
 * @param toast - function to display a toast message
 */
const handleAxiosError = (error: AxiosError, toast: ToastFunction) => {
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      const status = error.response.status;
      const data = error.response.data as AxiosErrorData;
      if (status === 401) {
        if (data.error === 'access_token_expired') {
            toast({
                title: "Access token expired",
                description: "Call the refresh token endpoint to get a new access token.",
                status: "error",
                duration: 9000,
                isClosable: true,
            });
          } else if (data.error === 'unauthorized') {
            toast({
              title: "Unauthorized",
              description: "You are not authorized to perform this action.",
              status: "error",
              duration: 9000,
              isClosable: true,
            });
          }
      } else {
        toast({
          title: "Error",
          description: "An error occurred.",
          status: "error",
          duration: 9000,
          isClosable: true,
        });
      }
    } else if (error.request) {
      // The request was made but no response was received
      toast({
        title: "Error",
        description: "No response received from server",
        status: "error",
        duration: 9000,
        isClosable: true,
      });
    } else {
      // Something happened in setting up the request that triggered an Error
      toast({
        title: "Error",
        description: error.message,
        status: "error",
        duration: 9000,
        isClosable: true,
      });
    }
}

export const createErrorHandler = (toast: ToastFunction) => {
    return (error: unknown) => {
      if (isAxiosError(error)) {
        handleAxiosError(error, toast);
      } else {
        handleDefaultError(error, toast);
      }
    };
};