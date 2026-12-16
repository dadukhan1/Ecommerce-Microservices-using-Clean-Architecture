var builder = DistributedApplication.CreateBuilder(args);

// MongoDB ? Catalog
var mongo = builder.AddMongoDB("catalogdb")
                   .WithDataVolume();

// Redis ? Basket
var redis = builder.AddRedis("basketdb");

// PostgreSQL ? Discount
var postgres = builder.AddPostgres("discount-postgres")
                      .WithDataVolume();
var discountDb = postgres.AddDatabase("discountdb");

// SQL Server ? Ordering + Identity
var sqlServer = builder.AddSqlServer("sqlserver")
                       .WithDataVolume();
var orderDb = sqlServer.AddDatabase("orderdb");
var identityDb = sqlServer.AddDatabase("identitydb");

// RabbitMQ
var rabbitMq = builder.AddRabbitMQ("rabbitmq");

// Catalog
var catalog = builder.AddDotnetProject("catalog", "../../Services/Catalog/Catalog.API/Catalog.API.csproj")
    .WithReference(mongo);

// Discount
var discount = builder.AddDotnetProject("discount", "../../Services/Discount/Discount.API/Discount.API.csproj")
    .WithReference(discountDb)
    .WithEnvironment("DatabaseSettings__ConnectionString", discountDb)
    .WaitFor(discountDb);

// Basket
var basket = builder.AddDotnetProject("basket", "../../Services/Basket/Basket.API/Basket.API.csproj")
    .WithReference(redis)
    .WithReference(rabbitMq)
    .WithReference(discount);

// Ordering
var ordering = builder.AddDotnetProject("ordering", "../../Services/Ordering/Ordering.API/Ordering.API.csproj")
    .WithReference(orderDb)
    .WithReference(rabbitMq);

// Payment
var payment = builder.AddDotnetProject("payment", "../../Services/Payment/Payment/Payment.csproj")
    .WithReference(rabbitMq);

// Identity
var identity = builder.AddDotnetProject("identity", "../../Services/Identity/Identity/Identity.csproj")
    .WithReference(identityDb)
    .WithEnvironment("Jwt__Key", "super_secure_secret_key_1234567890!@#")
    .WithEnvironment("Jwt__Issuer", "ecommerce.identity")
    .WithEnvironment("Jwt__Audience", "ecommerce.clients")
    .WithEnvironment("Jwt__DurationInMinutes", "60");

builder.AddDotnetProject("apigateway", "../../ApiGateway/ApiGateway/ApiGateway.csproj")
    .WithReference(identity)
    .WithReference(catalog)
    .WithReference(basket)
    .WithReference(ordering)
    .WithReference(payment)
    .WithReference(discount);

builder.Build().Run();