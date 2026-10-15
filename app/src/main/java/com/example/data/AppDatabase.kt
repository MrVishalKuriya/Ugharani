package com.example.data

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import com.example.data.daos.AppPreferenceDao
import com.example.data.daos.CustomerDao
import com.example.data.daos.DueDao
import com.example.data.daos.PaymentRecordDao
import com.example.data.daos.ProfileDao
import com.example.data.entities.AppPreferenceEntity
import com.example.data.entities.CustomerEntity
import com.example.data.entities.DueEntity
import com.example.data.entities.PaymentRecordEntity
import com.example.data.entities.ProfileEntity

@Database(
    entities = [
        ProfileEntity::class,
        CustomerEntity::class,
        DueEntity::class,
        PaymentRecordEntity::class,
        AppPreferenceEntity::class
    ],
    version = 5,
    exportSchema = false
)
abstract class AppDatabase : RoomDatabase() {
    abstract fun profileDao(): ProfileDao
    abstract fun customerDao(): CustomerDao
    abstract fun dueDao(): DueDao
    abstract fun paymentRecordDao(): PaymentRecordDao
    abstract fun appPreferenceDao(): AppPreferenceDao

    companion object {
        @Volatile
        private var INSTANCE: AppDatabase? = null

        fun getDatabase(context: Context): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    "ugharani_database"
                )
                    .fallbackToDestructiveMigration(dropAllTables = true)
                    .build()
                INSTANCE = instance
                instance
            }
        }
    }
}
