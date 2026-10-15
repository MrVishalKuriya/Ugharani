package com.example.auth

data class UserAccount(
    val id: String,
    val email: String,
    val displayName: String,
    val photoUrl: String? = null,
    val authProvider: String = "GOOGLE", // "GOOGLE", "PHONE", "DEMO"
    val businessName: String = "શ્રી ગણેશ ટેક્સટાઇલ્સ",
    val upiId: String = "vishal.patel@okhdfcbank"
)

object DemoAccounts {
    val VISHAL_GOOGLE = UserAccount(
        id = "usr_vishal_google",
        email = "vishalpravinbhai6@gmail.com",
        displayName = "Vishal Patel",
        photoUrl = "https://lh3.googleusercontent.com/a/default-user=s120-c",
        businessName = "શ્રી ગણેશ ટેક્સટાઇલ્સ (Shri Ganesh Textiles)",
        upiId = "vishal.patel@okhdfcbank"
    )

    val NEW_CLIENT = UserAccount(
        id = "usr_client_new",
        email = "rajesh.textiles@gmail.com",
        displayName = "Rajesh Shah",
        photoUrl = "https://lh3.googleusercontent.com/a/default-user=s120-c",
        businessName = "શાહ ફેબ્રિક્સ (Shah Fabrics)",
        upiId = "rajesh.shah@okhdfcbank"
    )
}
