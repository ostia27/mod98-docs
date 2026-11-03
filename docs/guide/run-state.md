# Run state

```csharp
float hp = Api.Health;
float max = Api.MaxHealth;
Api.Heal(10f);
Api.Damage(5f);

int gold = Api.Currency;
Api.AddCurrency(250);
```

The properties read `GameManager` directly and return `0` outside a run.

`Heal` and `Damage` call `GameManager.AddHealth` and `GameManager.LoseHealth`, so the game's own rules apply:
healing stops at the maximum, damage runs the death handling and both fire `Api.Events.HealthChanged`.
A negative amount is passed through unchanged, so `Heal(-5f)` damages and `Damage(-5f)` heals, exactly like
the game's methods. Outside a run both write a log line and do nothing.

`Currency` is rounded to the nearest unit. `AddCurrency` calls `GameManager.AddCurrency`, which also adds to
the run income and shows the floating text:

```csharp
Api.Events.EnemyKilled += () => Api.AddCurrency(1);
```

## Files

```csharp
string dir = Api.DataDirectory;   // %APPDATA%\Desktop Survivors 98\Modding
string path = Path.Combine(dir, "MyMod", "settings.json");
Directory.CreateDirectory(Path.GetDirectoryName(path)!);
```

The folder is created on first access and lives next to `save.dat`, so it survives game updates. Every mod
picks its own subfolder; so does the file format. `DataDirectory` returns `""` and logs when the folder
cannot be created, which is the only case worth checking.
