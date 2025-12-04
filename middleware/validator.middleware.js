import Joi from "joi";

export const registrationSchema = Joi.object({
    username: Joi.string()
    .min(3)
    .max(30)
    .required()
    .messages({
      'string.empty': 'Username is required',
      'string.min': 'Username must be at least 3 characters',
      'string.max': 'Username cannot be more than 30 characters',
    }),
    email: Joi.string()
        .email({ tlds: { allow: ["com", "net"] } })
        .required()
        .max(255),
        
    password: Joi.string()
        .min(8)
        .max(20)
        .required()
        .pattern(new RegExp(
            "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[!@#$%^&*])[A-Za-z\\d!@#$%^&*]{8,}$"
        ))
        .messages({
            'string.pattern.base': 'Password must contain at least one uppercase, one lowercase, one number, and one special character'
        }),
        
    phoneNumber: Joi.string()
        .pattern(/^[0-9]{11}$/)
        .required()
        .messages({
            'string.pattern.base': 'Phone number must be exactly 11 digits'
        }),
    transactionPin: Joi.string()
        .required()
        .messages({
          'string.pattern.base': 'PIN must be 4 to 6 digits',
        }),
});


export const loginUserSchema = Joi.object({
    email: Joi.string()
        .email({ tlds: { allow: ["com", "net"] } })
        .required()
        .max(255),
        
    password: Joi.string()
        .min(8)
        .max(20)
        .required()
        .pattern(new RegExp(
            "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[!@#$%^&*])[A-Za-z\\d!@#$%^&*]{8,}$"
        ))
        .messages({
            'string.pattern.base': 'Password must contain at least one uppercase, one lowercase, one number, and one special character'
        }),
})

export const changePasswordSchema = Joi.object({
  oldPassword: Joi.string()
    .min(8)
    .max(30)
    .required()
    .pattern(
      new RegExp(
        "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[!@#$%^&*])[A-Za-z\\d!@#$%^&*]{8,}$"
      )
    ),
    newPassword: Joi.string()
    .min(8)
    .max(30)
    .required()
    .pattern(
      new RegExp(
        "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[!@#$%^&*])[A-Za-z\\d!@#$%^&*]{8,}$"
      )
    )

})

export const acceptPasswordCode = Joi.object({
  email: Joi.string()
    .min(6)
    .max(60)
    .required()
    .email({ tlds: { allow: ["com", "net"] } }),
    providedCode: Joi.number(),
    newPassword: Joi.string()
    .min(8)
    .max(30)
    .required()
    .pattern(
      new RegExp(
        "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[!@#$%^&*])[A-Za-z\\d!@#$%^&*]{8,}$"
      )
    )

})

export const acceptCodeSchema = Joi.object({
  email: Joi.string()
        .email({ tlds: { allow: ["com", "net"] } })
        .required()
        .max(255),
  providedCode: Joi.number().required()

})
export const checkEmailSchema =Joi.object({
  email: Joi.string()
        .email({ tlds: { allow: ["com", "net"] } })
        .required()
        .max(255),
})

export const checkUsernameAndPhoneNumber = Joi.object({
  username: Joi.string()
    .min(3)
    .max(30)
    .required()
    .messages({
      'string.empty': 'Username is required',
      'string.min': 'Username must be at least 3 characters',
      'string.max': 'Username cannot be more than 30 characters',
    }),
    phoneNumber: Joi.string()
        .pattern(/^[0-9]{11}$/)
        .required()
        .messages({
            'string.pattern.base': 'Phone number must be exactly 11 digits'
        })
})
export const bundleValidationSchema = Joi.object({
  network: Joi.string().valid("MTN", "GLO", "AIRTEL", "9MOBILE").required(),
  planType: Joi.string().valid("SME", "CG", "GIFTING").required(),
  planName: Joi.string().min(3).max(100).required(),
  volume: Joi.string().required(),
  validity: Joi.string().required(),
  price: Joi.number().positive().required(),
  planCode: Joi.string().alphanum().min(4).required(),
  isActive: Joi.boolean().optional()
});

export const airtimePlanSchema = Joi.object({
    network: Joi.string().valid("MTN", "GLO", "AIRTEL", "9MOBILE").required(),
    networkType: Joi.string().valid("VTU", "SNS", "AWUF").required()
})
export const dataPurchaseSchema = Joi.object({
  network: Joi.string()
    .valid('MTN', 'GLO', 'AIRTEL', '9MOBILE')
    .required()
    .messages({
      'any.required': 'Network is required',
      'any.only': 'Network must be one of MTN, GLO, AIRTEL, or 9MOBILE',
    }),

  planType: Joi.string()
    .valid('SME', 'Gifting', 'Corporate')
    .required()
    .messages({
      'any.required': 'Plan type is required',
      'any.only': 'Plan type must be one of SME, Gifting, or Corporate',
    }),

  dataPlan: Joi.string()
    .required()
    .messages({
      'any.required': 'Dataplan is required',
    }),

  phoneNumber: Joi.string()
    .pattern(/^[0-9]{11}$/)
    .required()
    .messages({
      'string.pattern.base': 'Phone number must be 11 digits',
      'any.required': 'Phone number is required',
    }),

  transactionPin: Joi.string()
    .length(4)
    .pattern(/^[0-9]+$/)
    .required()
    .messages({
      'string.length': 'Transaction PIN must be 4 digits',
      'string.pattern.base': 'Transaction PIN must be numeric',
      'any.required': 'Transaction PIN is required',
    }),
    price: Joi.number().required().min(1).messages({
    'any.required': 'Price is required',
    'number.base': 'Price must be a number',
    'number.min': 'Price must be at least 1 NGN'})
});
export const manualFundingSchema = Joi.object({
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .required()
    .messages({
      'string.empty': 'Email is required',
      'string.email': 'Invalid email format',
    }),
  amount: Joi.number()
    .min(1)
    .required()
    .messages({
      'number.base': 'Amount must be a number',
      'number.min': 'Amount must be at least ₦1',
      'any.required': 'Amount is required',
    }),
  message: Joi.string().allow('').required()
});

export const airtimePurchaseSchema = Joi.object({
  network: Joi.number().integer().valid(1, 2, 3, 4).required(),
  mobile_number: Joi.string().pattern(/^0[789][01]\d{8}$/).required(),
  transactionPin: Joi.string().length(4).pattern(/^\d{4}$/).required(),
  amount: Joi.number().min(50).required(),
  airtime_type: Joi.string().valid("VTU", "awuf4U", "Share and Sell").required()
});

export const pinSchema = Joi.object({
  pin: Joi.string()
    .pattern(/^\d{4,6}$/)
    .required()
    .label("PIN")
    .messages({
      "string.pattern.base": "PIN must be 4 to 6 digits.",
      "any.required": "PIN is required."
    }),
    
  confirmPin: Joi.any()
    .valid(Joi.ref("pin"))
    .required()
    .label("Confirm PIN")
    .messages({
      "any.only": "Confirm PIN does not match.",
      "any.required": "Confirm PIN is required."
    }),
});

export const paymentSchema = Joi.object({
  amount: Joi.number().positive().required(),
});
